"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { AlertTriangle, Archive, X } from "lucide-react";

const SUGGESTED_REASONS = [
  "Position filled successfully",
  "Requisition canceled",
  "Budget freeze / on hold",
  "Role scope redefined",
  "Duplicate requisition",
];

export default function ArchiveJobModal({
  isOpen,
  onClose,
  job,
  onArchive,
  isArchiving = false,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  if (!isOpen || !job) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please provide a reason for archiving this job.");
      return;
    }
    setError("");
    onArchive({ id: job.id, reason: reason.trim() });
  };

  const handleSelectQuickReason = (text) => {
    setReason(text);
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <Archive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Archive Job Requisition</h3>
              <p className="text-xs text-slate-500">Close and unpublish this position</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isArchiving}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-amber-950">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Job to be archived:</span>
            </div>
            <p className="font-bold text-slate-900 text-xs pl-5">{job.title}</p>
            <p className="text-[11px] text-amber-800/90 pl-5 leading-relaxed pt-0.5">
              This job will be unlisted from the public careers page immediately. Candidates currently in the pipeline will remain accessible for records.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Archive Reason <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {SUGGESTED_REASONS.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => handleSelectQuickReason(sug)}
                  className={`text-[11px] px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                    reason === sug
                      ? "bg-blue-50 border-blue-300 text-blue-700 font-semibold"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-medium"
                  }`}
                >
                  {sug}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Candidate hired and accepted offer, requisition closed by management..."
              className="w-full text-xs rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-medium"
            />
            {error && <p className="text-[11px] text-red-600 font-medium">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isArchiving}
              className="text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              disabled={isArchiving || !reason.trim()}
              className="text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white border-transparent cursor-pointer shadow-xs"
            >
              <Archive className="w-3.5 h-3.5 mr-1.5" />
              {isArchiving ? "Archiving..." : "Archive Job"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

