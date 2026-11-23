"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  useGetAvailablePanelistsQuery,
  useGetGoogleCalendarStatusQuery,
  useScheduleInterviewMutation,
} from "@/store/api/interviewsApi";
import { useGetCandidatesQuery } from "@/store/api/jobsApi";
import { Calendar, Check, ExternalLink, Users, Video, X } from "lucide-react";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

function ScheduleInterviewModalContent({ onClose, candidate, onSuccess }) {
  const { data: panelists = [], isLoading: isLoadingPanelists } = useGetAvailablePanelistsQuery();
  const [scheduleInterview, { isLoading: isScheduling }] = useScheduleInterviewMutation();
  const { data: calendarStatus } = useGetGoogleCalendarStatusQuery();

  const candidateId = candidate?.id || candidate?.candidateId;

  // If candidate is not passed (e.g. opened from /interviews page), load candidates for selection
  const { data: candidatesData, isLoading: isLoadingCandidates } = useGetCandidatesQuery(
    undefined,
    { skip: Boolean(candidateId) },
  );
  const candidates = useMemo(() => candidatesData || [], [candidatesData]);

  const [selectedCandidateId, setSelectedCandidateId] = useState(() => candidateId || "");

  const [form, setForm] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(11, 0, 0, 0);
    const tzOffset = tomorrow.getTimezoneOffset() * 60000;
    const localISOTime = new Date(tomorrow.getTime() - tzOffset).toISOString().slice(0, 16);

    return {
      title: "Technical Round 1",
      round: 1,
      mode: "video",
      scheduledAt: localISOTime,
      durationMinutes: 45,
      linkType: "google_meet", // 'google_meet' | 'manual'
      meetingLink: "",
      panelUserIds: [],
    };
  });

  const [errorMessage, setErrorMessage] = useState("");

  const activeCandidate = useMemo(() => {
    if (candidate) return candidate;
    if (selectedCandidateId) {
      const match = candidates.find((c) => c.id === selectedCandidateId);
      if (match) return match;
    }
    return candidates.length > 0 ? candidates[0] : null;
  }, [candidate, selectedCandidateId, candidates]);

  const effectiveSelectedCandidateId = selectedCandidateId || activeCandidate?.id || "";

  const togglePanelist = (userId) => {
    setForm((prev) => {
      const exists = prev.panelUserIds.includes(userId);
      return {
        ...prev,
        panelUserIds: exists
          ? prev.panelUserIds.filter((id) => id !== userId)
          : [...prev.panelUserIds, userId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.scheduledAt) {
      setErrorMessage("Please select an interview date and time.");
      return;
    }

    if (form.linkType === "manual" && !form.meetingLink?.trim()) {
      setErrorMessage("Please provide a valid manual meeting link.");
      return;
    }

    const targetApplicationId =
      activeCandidate?.applicationId ||
      activeCandidate?.applications?.[0]?.id ||
      (activeCandidate?.id?.startsWith("app-") ? activeCandidate.id : null);

    if (!targetApplicationId) {
      setErrorMessage(
        "No active job application found for this candidate. Please select a candidate with an active application.",
      );
      return;
    }

    try {
      await scheduleInterview({
        applicationId: targetApplicationId,
        round: Number(form.round) || 1,
        title: form.title,
        mode: form.mode,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: Number(form.durationMinutes) || 45,
        linkType: form.linkType,
        meetingLink: form.linkType === "manual" ? form.meetingLink : undefined,
        panelUserIds: form.panelUserIds,
      }).unwrap();

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setErrorMessage(err?.data?.error?.message || err?.message || "Failed to schedule interview.");
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Schedule assessment interview</h2>
              <p className="text-xs text-slate-500">
                Candidate:{" "}
                <strong className="text-slate-800 font-semibold">
                  {activeCandidate?.name || "Select Candidate"}
                </strong>
                {activeCandidate?.email ? ` (${activeCandidate.email})` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {/* Candidate Dropdown when opened without preselected candidate */}
          {!candidate && (
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Candidate Requisition <span className="text-rose-500">*</span>
              </label>
              {isLoadingCandidates ? (
                <div className="text-slate-400 text-xs py-2">Loading candidates...</div>
              ) : (
                <select
                  required
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors shadow-2xs"
                  value={effectiveSelectedCandidateId}
                  onChange={(e) => setSelectedCandidateId(e.target.value)}
                >
                  <option value="">-- Select Candidate --</option>
                  {candidates.map((cand) => (
                    <option key={cand.id} value={cand.id}>
                      {cand.name} - {cand.recentJob || "General Applicant"} ({cand.email})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Round & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">Round #</label>
              <select
                className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors shadow-2xs"
                value={form.round}
                onChange={(e) => setForm({ ...form, round: Number(e.target.value) })}
              >
                <option value={1}>Round 1</option>
                <option value={2}>Round 2</option>
                <option value={3}>Round 3</option>
                <option value={4}>HR Round</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Interview Title / Assessment <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                placeholder="e.g. Technical Round 1 - Architecture"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
          </div>

          {/* Title Presets */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-xs text-slate-400 font-medium">Presets:</span>
            {[
              "Technical Round 1",
              "System Design & Coding",
              "Culture & Team Fit",
              "Final HR Round",
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setForm({ ...form, title: preset })}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Date, Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Scheduled Date & Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors shadow-2xs font-mono"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">Duration</label>
              <select
                className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors shadow-2xs"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
              >
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
                <option value={90}>90 mins</option>
              </select>
            </div>
          </div>

          {/* Meeting Link Options */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-blue-600" />
                <span>Meeting link generation</span>
              </label>
              <a
                href="https://meet.google.com/new"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                title="Launch Google Meet in a new tab to create an instant room"
              >
                <span>Create Meet room</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Google Calendar Automated Status */}
            {calendarStatus?.connected ? (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Google Calendar API active ({calendarStatus.email})</span>
                </div>
                <span className="text-xs text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md font-medium border border-emerald-200/60">
                  Auto-invites & Google Meet
                </span>
              </div>
            ) : calendarStatus?.authUrl ? (
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Automated Google Calendar & Meet sync</span>
                </div>
                <a
                  href={calendarStatus.authUrl}
                  className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium text-xs hover:bg-blue-700 transition-colors inline-flex items-center gap-1 shrink-0"
                >
                  <span>Connect calendar</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label
                className={`p-2.5 rounded-lg border flex flex-col gap-0.5 cursor-pointer text-left transition-colors ${
                  form.linkType === "google_meet"
                    ? "bg-blue-50 border-blue-300 text-blue-900 shadow-2xs"
                    : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs">Google Meet (Auto-Generate)</span>
                  {form.linkType === "google_meet" && <Check className="w-3 h-3 text-blue-600" />}
                </div>
                <span className="text-xs text-slate-500">
                  Auto-generates Google Meet room code
                </span>
                <input
                  type="radio"
                  name="linkType"
                  value="google_meet"
                  checked={form.linkType === "google_meet"}
                  onChange={() => setForm({ ...form, linkType: "google_meet" })}
                  className="sr-only"
                />
              </label>

              <label
                className={`p-2.5 rounded-lg border flex flex-col gap-0.5 cursor-pointer text-left transition-colors ${
                  form.linkType === "manual"
                    ? "bg-blue-50 border-blue-300 text-blue-900 shadow-2xs"
                    : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs">Paste Custom Google Meet</span>
                  {form.linkType === "manual" && <Check className="w-3 h-3 text-blue-600" />}
                </div>
                <span className="text-xs text-slate-500">
                  Paste your active Google Meet link
                </span>
                <input
                  type="radio"
                  name="linkType"
                  value="manual"
                  checked={form.linkType === "manual"}
                  onChange={() => setForm({ ...form, linkType: "manual" })}
                  className="sr-only"
                />
              </label>
            </div>

            {form.linkType === "manual" && (
              <div className="pt-1">
                <Input
                  required
                  placeholder="https://meet.google.com/xyz-abcd-efg"
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                />
              </div>
            )}
          </div>

          {/* Panel Interviewers Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-600" />
                <span>Assign interview panel</span>
              </label>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {form.panelUserIds.length} selected
              </span>
            </div>

            {isLoadingPanelists ? (
              <div className="py-3 text-center text-slate-400 text-xs">
                Loading staff members...
              </div>
            ) : (
              <div className="max-h-36 overflow-y-auto border border-slate-200/80 rounded-xl p-2 space-y-1 bg-slate-50">
                {panelists.map((user) => {
                  const isSelected = form.panelUserIds.includes(user.id);
                  return (
                    <button
                      type="button"
                      key={user.id}
                      onClick={() => togglePanelist(user.id)}
                      className={`w-full p-2 rounded-lg flex items-center justify-between cursor-pointer transition-colors text-left ${
                        isSelected
                          ? "bg-white border border-brand/50 shadow-xs"
                          : "hover:bg-white/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            isSelected ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{user.name}</div>
                          <div className="text-xs text-slate-400">{user.email}</div>
                        </div>
                      </div>
                      <Badge
                        variant={
                          user.role === "admin"
                            ? "brand"
                            : user.role === "HR"
                              ? "accent"
                              : "neutral"
                        }
                        size="sm"
                      >
                        {user.role}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isScheduling}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isScheduling}
              className="font-semibold cursor-pointer"
            >
              {isScheduling ? "Scheduling..." : "Schedule Interview Session"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default function ScheduleInterviewModal({ isOpen, onClose, candidate, onSuccess }) {
  if (!isOpen) return null;

  return (
    <ScheduleInterviewModalContent
      onClose={onClose}
      candidate={candidate}
      onSuccess={onSuccess}
    />
  );
}
