"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import Input from "@/components/ui/Input";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { ROLES } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import {
  useApproveRequisitionMutation,
  useCreateDepartmentMutation,
  useCreateRequisitionMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useGetRequisitionsQuery,
  useRejectRequisitionMutation,
  useUpdateDepartmentMutation,
} from "@/store/api/requisitionsApi";
import { selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";

const STATUS_BADGES = {
  pending: { label: "Pending Approval", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  draft: { label: "Draft", variant: "default" },
};

export default function RequisitionsPage() {
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || ROLES.INTERVIEWER;
  const canApprove = currentRole === ROLES.ADMIN || currentRole === ROLES.HR;
  const canManageDepartments = currentRole === ROLES.ADMIN || currentRole === ROLES.HR;
  const canCreateJob = currentRole === ROLES.ADMIN || currentRole === ROLES.HR;

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showReqModal, setShowReqModal] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Form states
  const [reqForm, setReqForm] = useState({
    title: "",
    departmentId: "",
    openings: 1,
    budgetBand: "",
    businessJustification: "",
  });
  const [deptName, setDeptName] = useState("");

  const { data: departments = [] } = useGetDepartmentsQuery();
  const { data: requisitions = [], isLoading } = useGetRequisitionsQuery({
    status: statusFilter !== "All" ? statusFilter.toLowerCase() : undefined,
    search: search.trim() || undefined,
  });

  const [createRequisition, { isLoading: isCreatingReq }] = useCreateRequisitionMutation();
  const [createDepartment, { isLoading: isCreatingDept }] = useCreateDepartmentMutation();
  const [updateDepartment, { isLoading: isUpdatingDept }] = useUpdateDepartmentMutation();
  const [deleteDepartment] = useDeleteDepartmentMutation();
  const [approveRequisition] = useApproveRequisitionMutation();
  const [rejectRequisition] = useRejectRequisitionMutation();

  const notify = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleCreateRequisition = async (e) => {
    e.preventDefault();
    try {
      await createRequisition({
        ...reqForm,
        openings: Number(reqForm.openings) || 1,
      }).unwrap();
      setShowReqModal(false);
      setReqForm({
        title: "",
        departmentId: "",
        openings: 1,
        budgetBand: "",
        businessJustification: "",
      });
      notify("success", "Requisition submitted for approval.");
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to create requisition.");
    }
  };

  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await updateDepartment({ id: editingDept.id, name: deptName }).unwrap();
        notify("success", "Department updated successfully.");
      } else {
        await createDepartment({ name: deptName }).unwrap();
        notify("success", "Department created successfully.");
      }
      setShowDeptModal(false);
      setEditingDept(null);
      setDeptName("");
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to save department.");
    }
  };

  const handleDeleteDepartment = async (dept) => {
    try {
      await deleteDepartment(dept.id).unwrap();
      notify("success", `Department '${dept.name}' deleted.`);
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to delete department.");
    }
  };

  const handleReview = async (id, action) => {
    try {
      if (action === "approve") {
        await approveRequisition({ id, action: "approve" }).unwrap();
        notify("success", "Requisition approved. HR can now create and publish a job.");
      } else {
        await rejectRequisition({ id, reason: "Rejected during review" }).unwrap();
        notify("success", "Requisition rejected.");
      }
    } catch (err) {
      notify("error", err?.data?.error?.message || `Failed to ${action} requisition.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Job Requisitions &amp; Departments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Raise hiring headcount requests, manage department approvals, and launch approved job
            postings.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {canManageDepartments && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingDept(null);
                setDeptName("");
                setShowDeptModal(true);
              }}
            >
              <Building2 className="w-3.5 h-3.5 mr-1.5" />
              Add Department
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={() => setShowReqModal(true)}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Request Requisition
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Departments Strip */}
      <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-xs">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Active Departments ({departments.length})
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {departments.length === 0 ? (
            <span className="text-xs text-slate-400">No departments configured yet.</span>
          ) : (
            departments.map((dept) => (
              <span
                key={dept.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
              >
                <Building2 className="w-3 h-3 text-slate-400" />
                {dept.name}
                <span className="text-[11px] font-mono text-slate-400">
                  ({dept.requisitionCount || 0})
                </span>
                {canManageDepartments && (
                  <span className="inline-flex items-center gap-1 ml-1 pl-1.5 border-l border-slate-200">
                    <button
                      type="button"
                      title="Edit department"
                      onClick={() => {
                        setEditingDept(dept);
                        setDeptName(dept.name);
                        setShowDeptModal(true);
                      }}
                      className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Delete department"
                      onClick={() => handleDeleteDepartment(dept)}
                      className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </span>
            ))
          )}
        </div>
      </Card>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {["All", "Pending", "Approved", "Rejected"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, department, or budget..."
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Requisitions List */}
      {isLoading ? (
        <Card className="p-8 text-center text-xs text-slate-500">Loading requisitions...</Card>
      ) : requisitions.length === 0 ? (
        <Card className="p-10 text-center border border-slate-200 bg-white rounded-xl">
          <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-900">No requisitions found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Submit a new hiring requisition to get approval before publishing a job.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requisitions.map((req) => {
            const statusCfg = STATUS_BADGES[req.approvalStatus] || STATUS_BADGES.pending;
            return (
              <Card
                key={req.id}
                className="p-5 border border-slate-200 bg-white rounded-xl shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{req.title}</h3>
                    <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {req.departmentName}
                    </span>
                    <CopyIdBadge id={req.id} />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span>
                      Openings: <strong className="text-slate-800">{req.openings}</strong>
                    </span>
                    {req.budgetBand && (
                      <span>
                        Budget: <strong className="text-slate-800">{req.budgetBand}</strong>
                      </span>
                    )}
                    <span>
                      Requested by:{" "}
                      <strong className="text-slate-800">{req.requestedBy?.name || "Staff"}</strong>
                    </span>
                    {req.approvedBy && (
                      <span>
                        Reviewed by:{" "}
                        <strong className="text-slate-800">{req.approvedBy.name}</strong>
                      </span>
                    )}
                  </div>

                  {req.businessJustification && (
                    <p className="text-xs text-slate-600 pt-1">{req.businessJustification}</p>
                  )}

                  {req.linkedJobs?.length > 0 && (
                    <div className="flex items-center gap-2 pt-1 text-xs text-blue-700 font-medium">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>
                        Linked Job: {req.linkedJobs[0].title} ({req.linkedJobs[0].status})
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {req.approvalStatus === "pending" && canApprove && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleReview(req.id, "approve")}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(req.id, "reject")}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1 text-red-500" />
                        Reject
                      </Button>
                    </>
                  )}

                  {req.approvalStatus === "pending" && !canApprove && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-700 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      Awaiting HR/Admin approval
                    </span>
                  )}

                  {req.approvalStatus === "approved" && canCreateJob && (
                    <Link href={`${ROUTES.JOBS}?requisitionId=${req.id}`}>
                      <Button variant="outline" size="sm">
                        <Briefcase className="w-3.5 h-3.5 mr-1.5" />
                        Create Job
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Requisition Modal */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">New Hiring Requisition</h2>
              <button
                type="button"
                onClick={() => setShowReqModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRequisition} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Role Title *
                </label>
                <Input
                  required
                  value={reqForm.title}
                  onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })}
                  placeholder="e.g. Senior Backend Engineer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department *
                  </label>
                  <SearchableSelect
                    required
                    value={reqForm.departmentId}
                    onChange={(val) => setReqForm({ ...reqForm, departmentId: val })}
                    placeholder="Select department"
                    searchPlaceholder="Search by department name or ID..."
                    options={departments.map((dept) => ({
                      value: dept.id,
                      label: dept.name,
                      badge: dept.id,
                    }))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Openings *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={reqForm.openings}
                    onChange={(e) => setReqForm({ ...reqForm, openings: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Budget Band (LPA)
                </label>
                <Input
                  value={reqForm.budgetBand}
                  onChange={(e) => setReqForm({ ...reqForm, budgetBand: e.target.value })}
                  placeholder="e.g. 15-22 LPA"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business Justification
                </label>
                <textarea
                  rows={3}
                  value={reqForm.businessJustification}
                  onChange={(e) =>
                    setReqForm({ ...reqForm, businessJustification: e.target.value })
                  }
                  placeholder="Why is this headcount needed now?"
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReqModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={isCreatingReq}>
                  {isCreatingReq ? "Submitting..." : "Submit for Approval"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Create / Edit Department Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingDept ? "Edit Department" : "Add Department"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowDeptModal(false);
                  setEditingDept(null);
                  setDeptName("");
                }}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDepartment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Name *
                </label>
                <Input
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Engineering, Product, Design"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowDeptModal(false);
                    setEditingDept(null);
                    setDeptName("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isCreatingDept || isUpdatingDept}
                >
                  {isCreatingDept || isUpdatingDept
                    ? "Saving..."
                    : editingDept
                      ? "Save Changes"
                      : "Create Department"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
