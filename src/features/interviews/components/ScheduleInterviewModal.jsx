"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  useGetAvailablePanelistsQuery,
  useScheduleInterviewMutation,
} from "@/store/api/interviewsApi";
import { Calendar, Check, Clock, Link as LinkIcon, User, Users, Video, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function ScheduleInterviewModal({ isOpen, onClose, candidate, onSuccess }) {
  const [mounted, setMounted] = useState(false);
  const { data: panelists = [], isLoading: isLoadingPanelists } = useGetAvailablePanelistsQuery();
  const [scheduleInterview, { isLoading: isScheduling }] = useScheduleInterviewMutation();

  const [form, setForm] = useState({
    title: "Technical Round 1",
    round: 1,
    mode: "video",
    scheduledAt: "",
    durationMinutes: 45,
    linkType: "google_meet", // 'google_meet' | 'manual'
    meetingLink: "",
    panelUserIds: [],
  });

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setMounted(true);
    // Set default scheduledAt to tomorrow at 11:00 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(11, 0, 0, 0);
    const tzOffset = tomorrow.getTimezoneOffset() * 60000;
    const localISOTime = new Date(tomorrow.getTime() - tzOffset).toISOString().slice(0, 16);

    setForm((prev) => ({
      ...prev,
      scheduledAt: localISOTime,
    }));
  }, []);

  if (!isOpen || !mounted) return null;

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

    const targetApplicationId = candidate?.applicationId || candidate?.applications?.[0]?.id;

    if (!targetApplicationId) {
      setErrorMessage("No active application found for this candidate.");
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

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-border shadow-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-surface-900">Schedule Assessment Interview</h2>
              <p className="text-[11px] text-surface-500">
                Candidate:{" "}
                <strong className="text-surface-700">
                  {candidate?.name || "Selected Candidate"}
                </strong>
                {candidate?.email ? ` (${candidate.email})` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMessage}
            </div>
          )}

          {/* Round & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">Round #</label>
              <select
                className="w-full h-9 px-3 rounded-lg border border-border text-xs bg-white text-surface-900 focus:outline-brand focus:border-brand"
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
              <label className="block text-xs font-semibold text-surface-900 mb-1">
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
            <span className="text-[11px] text-surface-400">Presets:</span>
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
                className="px-2 py-0.5 rounded-md bg-surface-100 hover:bg-surface-200 text-surface-700 text-[11px] transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Date, Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-surface-900 mb-1">
                Scheduled Date & Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                className="w-full h-9 px-3 rounded-lg border border-border text-xs bg-white text-surface-900 focus:outline-brand focus:border-brand"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">Duration</label>
              <select
                className="w-full h-9 px-3 rounded-lg border border-border text-xs bg-white text-surface-900 focus:outline-brand focus:border-brand"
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
          <div className="p-3.5 rounded-xl bg-surface-50 border border-border space-y-2.5">
            <label className="block text-xs font-bold text-surface-900 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-brand" />
              <span>Meeting Link Generation</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label
                className={`p-2.5 rounded-lg border flex flex-col gap-0.5 cursor-pointer text-left transition-all ${
                  form.linkType === "google_meet"
                    ? "bg-brand-50 border-brand text-brand"
                    : "bg-white border-border text-surface-700 hover:border-surface-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px]">Google Meet (Auto-Generate)</span>
                  {form.linkType === "google_meet" && <Check className="w-3 h-3 text-brand" />}
                </div>
                <span className="text-[10px] text-surface-500">
                  Auto-generates Google Meet link via Calendar API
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
                className={`p-2.5 rounded-lg border flex flex-col gap-0.5 cursor-pointer text-left transition-all ${
                  form.linkType === "manual"
                    ? "bg-brand-50 border-brand text-brand"
                    : "bg-white border-border text-surface-700 hover:border-surface-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px]">Paste Custom Google Meet</span>
                  {form.linkType === "manual" && <Check className="w-3 h-3 text-brand" />}
                </div>
                <span className="text-[10px] text-surface-500">
                  Paste your existing Google Meet URL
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
              <label className="block text-xs font-bold text-surface-900 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-surface-600" />
                <span>Assign Interview Panel / Staff Members</span>
              </label>
              <span className="text-[11px] text-surface-500">
                {form.panelUserIds.length} selected
              </span>
            </div>

            {isLoadingPanelists ? (
              <div className="py-3 text-center text-surface-400 text-xs">
                Loading staff members...
              </div>
            ) : (
              <div className="max-h-36 overflow-y-auto border border-border rounded-xl p-2 space-y-1 bg-surface-50">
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
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isSelected ? "bg-brand text-white" : "bg-surface-200 text-surface-700"
                          }`}
                        >
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-surface-900">{user.name}</div>
                          <div className="text-[10px] text-surface-400">{user.email}</div>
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
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-border">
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
              className="font-semibold"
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
