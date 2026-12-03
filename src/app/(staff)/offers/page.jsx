"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import Input from "@/components/ui/Input";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useGetCandidatesQuery } from "@/store/api/jobsApi";
import {
  useCreateOfferMutation,
  useGetOffersQuery,
  useUpdateOfferMutation,
  useUpdateOfferStatusMutation,
} from "@/store/api/offersApi";
import {
  BadgeIndianRupee,
  Calendar,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Send,
  X,
  XCircle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

const STATUS_BADGES = {
  draft: { label: "Draft", variant: "default" },
  sent: { label: "Sent", variant: "warning" },
  accepted: { label: "Accepted", variant: "success" },
  declined: { label: "Declined", variant: "danger" },
  withdrawn: { label: "Withdrawn", variant: "default" },
};

function formatCurrency(val) {
  if (!val && val !== 0) return "—";
  return `₹${Number(val).toLocaleString("en-IN")}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function OffersContent() {
  const searchParams = useSearchParams();
  const applicationIdParam = searchParams.get("applicationId") || "";

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [handledParam, setHandledParam] = useState(false);
  const [pendingStatusAction, setPendingStatusAction] = useState(null);

  const [form, setForm] = useState({
    applicationId: "",
    offeredCtc: "",
    joiningDate: "",
    status: "draft",
    notes: "",
  });

  const { data: offers = [], isLoading } = useGetOffersQuery({
    status: statusFilter !== "All" ? statusFilter.toLowerCase() : undefined,
    search: search.trim() || undefined,
  });

  const { data: candidates = [] } = useGetCandidatesQuery(undefined, {
    skip: !showModal || Boolean(editingOffer),
  });

  useEffect(() => {
    if (!applicationIdParam || isLoading || handledParam) return;
    const existingOffer = offers.find((o) => o.applicationId === applicationIdParam);
    if (existingOffer) {
      openEditModal(existingOffer);
    } else {
      setEditingOffer(null);
      setForm({
        applicationId: applicationIdParam,
        offeredCtc: "",
        joiningDate: "",
        status: "draft",
        notes: "",
      });
      setShowModal(true);
    }
    setHandledParam(true);
  }, [applicationIdParam, offers, isLoading, handledParam]);

  const applicationOptions = useMemo(() => {
    const existingAppIds = new Set(offers.map((o) => o.applicationId));
    const options = [];
    for (const cand of candidates) {
      if (Array.isArray(cand.applications) && cand.applications.length > 0) {
        for (const app of cand.applications) {
          if (!existingAppIds.has(app.id)) {
            options.push({
              applicationId: app.id,
              email: cand.email,
              label: `${cand.name} — ${app.jobTitle || app.jobs?.title || "Position"} (${app.stageName || app.status || "Active"})`,
            });
          }
        }
      } else if (cand.applicationId && !existingAppIds.has(cand.applicationId)) {
        options.push({
          applicationId: cand.applicationId,
          email: cand.email,
          label: `${cand.name} — ${cand.recentJob || "Position"} (${cand.recentStage || "Active"})`,
        });
      }
    }
    return options;
  }, [candidates, offers]);

  const [createOffer, { isLoading: isCreating }] = useCreateOfferMutation();
  const [updateOffer, { isLoading: isUpdating }] = useUpdateOfferMutation();
  const [updateOfferStatus] = useUpdateOfferStatusMutation();

  const notify = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const openCreateModal = () => {
    setEditingOffer(null);
    setForm({
      applicationId: "",
      offeredCtc: "",
      joiningDate: "",
      status: "draft",
      notes: "",
    });
    setShowModal(true);
  };

  const openEditModal = (offer) => {
    setEditingOffer(offer);
    setForm({
      applicationId: offer.applicationId,
      offeredCtc: String(offer.offeredCtc || ""),
      joiningDate: offer.joiningDate ? new Date(offer.joiningDate).toISOString().split("T")[0] : "",
      status: offer.status || "draft",
      notes: offer.notes || "",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingOffer) {
        await updateOffer({
          id: editingOffer.id,
          offeredCtc: Number(form.offeredCtc),
          joiningDate: form.joiningDate,
          status: form.status,
          notes: form.notes,
        }).unwrap();
        notify("success", "Offer updated successfully.");
      } else {
        await createOffer({
          applicationId: form.applicationId,
          offeredCtc: Number(form.offeredCtc),
          joiningDate: form.joiningDate,
          status: form.status,
          notes: form.notes,
        }).unwrap();
        notify("success", "Offer created successfully.");
      }
      setShowModal(false);
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to save offer.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOfferStatus({ id, status }).unwrap();
      notify("success", `Offer marked as ${status}.`);
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to update offer status.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Offers Tracking</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track offered compensation, joining dates, and candidate offer acceptance status (HR
            &amp; Admin only).
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Create Offer
        </Button>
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

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Offers
          </p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{offers.length}</p>
        </Card>
        <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Sent / Pending
          </p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {offers.filter((o) => o.status === "sent").length}
          </p>
        </Card>
        <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Accepted
          </p>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {offers.filter((o) => o.status === "accepted").length}
          </p>
        </Card>
        <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Acceptance Rate
          </p>
          <p className="text-2xl font-bold text-blue-700 tabular-nums mt-1">
            {offers.length > 0
              ? `${Math.round(
                  (offers.filter((o) => o.status === "accepted").length / offers.length) * 100,
                )}%`
              : "0%"}
          </p>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {["All", "Draft", "Sent", "Accepted", "Declined", "Withdrawn"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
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
            placeholder="Search by candidate or job..."
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Offers List */}
      {isLoading ? (
        <Card className="p-8 text-center text-xs text-slate-500">Loading offers...</Card>
      ) : offers.length === 0 ? (
        <Card className="p-10 text-center border border-slate-200 bg-white rounded-xl">
          <BadgeIndianRupee className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-900">No offers recorded</h3>
          <p className="text-xs text-slate-500 mt-1">
            Create an offer for a shortlisted candidate to track its status and joining date.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {offers.map((offer) => {
            const statusCfg = STATUS_BADGES[offer.status] || STATUS_BADGES.draft;
            return (
              <Card
                key={offer.id}
                className="p-5 border border-slate-200 hover:border-slate-300 transition-colors bg-white rounded-xl shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {offer.candidate?.name || "Candidate"}
                      </h3>
                      <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                      {offer.job?.title && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {offer.job.title}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CopyIdBadge id={offer.id} label="Offer" />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeIndianRupee className="w-3.5 h-3.5 text-slate-500" />
                      Offered CTC:{" "}
                      <strong className="text-slate-900 font-mono tabular-nums">
                        {formatCurrency(offer.offeredCtc)}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      Joining:{" "}
                      <strong className="text-slate-900 tabular-nums">
                        {formatDate(offer.joiningDate)}
                      </strong>
                    </span>
                    {offer.candidate?.email && (
                      <span className="text-slate-500">{offer.candidate.email}</span>
                    )}
                  </div>

                  {offer.notes && <p className="text-xs text-slate-600 pt-1">{offer.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {offer.status === "draft" && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleStatusChange(offer.id, "sent")}
                    >
                      <Send className="w-3.5 h-3.5 mr-1" />
                      Mark Sent
                    </Button>
                  )}

                  {offer.status === "sent" && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleStatusChange(offer.id, "accepted")}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        Accepted
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPendingStatusAction({
                            id: offer.id,
                            status: "declined",
                            candidateName: offer.candidate?.name || "this candidate",
                          })
                        }
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1 text-rose-500" />
                        Declined
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPendingStatusAction({
                            id: offer.id,
                            status: "withdrawn",
                            candidateName: offer.candidate?.name || "this candidate",
                          })
                        }
                      >
                        Withdraw
                      </Button>
                    </>
                  )}

                  <Button variant="outline" size="sm" onClick={() => openEditModal(offer)}>
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirm Offer Status Modal */}
      {pendingStatusAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <h2 className="text-base font-bold text-slate-900">
              Mark offer as {pendingStatusAction.status}?
            </h2>
            <p className="text-xs text-slate-600">
              Are you sure you want to mark the offer for{" "}
              <strong className="text-slate-900">{pendingStatusAction.candidateName}</strong> as{" "}
              <strong className="text-slate-900">{pendingStatusAction.status}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={() => setPendingStatusAction(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="bg-rose-600 hover:bg-rose-700 text-white"
                onClick={async () => {
                  const action = pendingStatusAction;
                  setPendingStatusAction(null);
                  await handleStatusChange(action.id, action.status);
                }}
              >
                Confirm
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Create / Edit Offer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingOffer ? "Update Offer" : "Create Offer"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {!editingOffer && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Candidate Application *
                  </label>
                  <SearchableSelect
                    required
                    value={form.applicationId}
                    onChange={(val) => setForm({ ...form, applicationId: val })}
                    placeholder="Select candidate application"
                    searchPlaceholder="Search by candidate name, email, or job..."
                    options={applicationOptions.map((opt) => ({
                      value: opt.applicationId,
                      label: opt.label,
                      sublabel: opt.email,
                    }))}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Offered CTC (Annual ₹) *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={form.offeredCtc}
                    onChange={(e) => setForm({ ...form, offeredCtc: e.target.value })}
                    placeholder="e.g. 1800000"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expected Joining Date *
                  </label>
                  <Input
                    type="date"
                    required
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offer Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="accepted">Accepted</option>
                  <option value="declined">Declined</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offer Notes
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Compensation breakdown, joining bonus, or special terms..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isCreating || isUpdating}
                >
                  {isCreating || isUpdating
                    ? "Saving..."
                    : editingOffer
                      ? "Save Changes"
                      : "Create Offer"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function OffersPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR]}>
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
          </div>
        }
      >
        <OffersContent />
      </Suspense>
    </ProtectedRoute>
  );
}
