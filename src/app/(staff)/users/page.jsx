"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ALL_ROLES, ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import {
  useGetUsersQuery,
  useRejectUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from "@/store/api/usersApi";
import { Ban, Check, Clock, RefreshCw, ShieldAlert, UserCheck, XCircle } from "lucide-react";
import { useState } from "react";

export default function StaffUsersPage() {
  const { data: users = [], isLoading, refetch } = useGetUsersQuery();
  const [updateRole, { isLoading: isUpdatingRole }] = useUpdateUserRoleMutation();
  const [updateStatus] = useUpdateUserStatusMutation();
  const [rejectUser, { isLoading: isRejecting }] = useRejectUserMutation();

  const [selectedUser, setSelectedUser] = useState(null);
  const [actionRole, setActionRole] = useState(ROLES.INTERVIEWER);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const getRoleVariant = (role) => {
    switch (role) {
      case "admin":
        return "danger";
      case "HR":
        return "brand";
      case "hiring manager":
        return "warning";
      case "interviewer":
        return "neutral";
      default:
        return "neutral";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md text-[11px]">
            <UserCheck className="w-3 h-3 text-emerald-600" />
            Active
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 text-amber-800 font-semibold bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md text-[11px]">
            <Clock className="w-3 h-3 text-amber-600" />
            Pending approval
          </span>
        );
      case "suspended":
        return (
          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold bg-rose-50 border border-rose-200/80 px-2 py-0.5 rounded-md text-[11px]">
            <Ban className="w-3 h-3 text-rose-600" />
            Suspended
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold bg-rose-50 border border-rose-200/80 px-2 py-0.5 rounded-md text-[11px]">
            <XCircle className="w-3 h-3 text-rose-600" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="text-slate-500 font-medium capitalize text-xs">{status}</span>
        );
    }
  };

  const handleQuickApprove = async (userId, targetRole) => {
    try {
      await updateRole({ id: userId, role: targetRole, status: "active" }).unwrap();
      setFeedbackMsg({
        type: "success",
        text: `User account approved and activated as '${targetRole}' successfully.`,
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text: err?.data?.error?.message || "Failed to approve user.",
      });
    }
  };

  const handleRejectUser = async (userId, userName) => {
    try {
      await rejectUser(userId).unwrap();
      setFeedbackMsg({
        type: "success",
        text: `Access request for ${userName} has been rejected.`,
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text: err?.data?.error?.message || "Failed to reject user.",
      });
    }
  };

  const handleToggleSuspend = async (user) => {
    const nextStatus = user.status === "suspended" ? "active" : "suspended";
    try {
      await updateStatus({ id: user.id, status: nextStatus }).unwrap();
      setFeedbackMsg({
        type: "success",
        text: `User status updated to '${nextStatus}'.`,
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text: err?.data?.error?.message || "Failed to update status.",
      });
    }
  };

  const handleSaveRoleChange = async () => {
    if (!selectedUser) return;
    try {
      await updateRole({ id: selectedUser.id, role: actionRole }).unwrap();
      setSelectedUser(null);
      setFeedbackMsg({
        type: "success",
        text: `Assigned new role '${actionRole}' to ${selectedUser.name}.`,
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text: err?.data?.error?.message || "Failed to change role.",
      });
    }
  };

  const pendingUsers = users.filter((u) => u.status === "pending");
  const activeStaff = users.filter((u) => u.status !== "pending");

  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Staff &amp; Roles</h1>
            <p className="text-xs text-slate-500 mt-1">
              Internal authorized personnel directory and RBAC permission governance.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              Refresh
            </Button>
          </div>
        </div>

        {feedbackMsg && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
              feedbackMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="text-xs font-semibold underline ml-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section 1: Pending Approvals Queue */}
        {pendingUsers.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-md bg-amber-500 text-white flex items-center justify-center font-bold font-mono text-xs">
                  {pendingUsers.length}
                </span>
                <h2 className="text-sm font-bold text-amber-950">
                  Pending staff approvals
                </h2>
              </div>
              <span className="text-xs text-amber-800 font-medium">
                New accounts awaiting role authorization
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {pendingUsers.map((user) => (
                <div
                  key={user.id}
                  className="bg-white rounded-xl border border-amber-200/90 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">{user.name}</h3>
                      <p className="text-xs text-slate-500 font-mono">{user.email}</p>
                    </div>
                    {getStatusBadge(user.status)}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Approve as:</span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleQuickApprove(user.id, ROLES.INTERVIEWER)}
                        disabled={isUpdatingRole}
                      >
                        Interviewer
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickApprove(user.id, ROLES.HR)}
                        disabled={isUpdatingRole}
                        className="text-blue-600 border-blue-200 hover:bg-blue-50"
                      >
                        HR
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 cursor-pointer"
                        onClick={() => handleRejectUser(user.id, user.name)}
                        disabled={isUpdatingRole || isRejecting}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-0.5" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: All Active & Verified Staff Members */}
        <Card className="p-0 overflow-hidden border border-slate-200 shadow-xs">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-900">
              Registered Staff Directory ({activeStaff.length})
            </h2>
            <span className="text-[11px] text-slate-500 font-medium">
              Authorized Suffescom workspace users
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 pl-5">Staff Member</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Assigned Role</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      Loading staff directory...
                    </td>
                  </tr>
                ) : activeStaff.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No staff accounts found.
                    </td>
                  </tr>
                ) : (
                  activeStaff.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 pl-5 font-bold text-slate-900 flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                          {member.name?.charAt(0) || "U"}
                        </div>
                        <span>{member.name}</span>
                      </td>
                      <td className="p-3.5 text-slate-600 font-mono">{member.email}</td>
                      <td className="p-3.5">
                        <Badge variant={getRoleVariant(member.role)}>
                          <ShieldAlert className="w-3 h-3 mr-1" />
                          {member.role}
                        </Badge>
                      </td>
                      <td className="p-3.5">{getStatusBadge(member.status)}</td>
                      <td className="p-3.5 pr-5 text-right space-x-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedUser(member);
                            setActionRole(member.role);
                          }}
                        >
                          Change Role
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={
                            member.status === "suspended"
                              ? "text-emerald-700 hover:bg-emerald-50"
                              : "text-rose-600 hover:bg-rose-50"
                          }
                          onClick={() => handleToggleSuspend(member)}
                        >
                          {member.status === "suspended" ? "Unsuspend" : "Suspend"}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Modal: Change Role */}
        {selectedUser && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4 font-sans">
              <div>
                <h3 className="text-base font-bold text-slate-900">Change Staff Role</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update permissions for <strong>{selectedUser.name}</strong> ({selectedUser.email}).
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Select RBAC Role:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setActionRole(role)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                        actionRole === role
                          ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600 shadow-2xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="capitalize">{role}</span>
                        {actionRole === role && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setSelectedUser(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveRoleChange}
                  isLoading={isUpdatingRole}
                >
                  Save Role
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
