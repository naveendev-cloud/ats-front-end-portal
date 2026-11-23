"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { UserPlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function AddCandidateModal({ isOpen, onClose, activeJob, onAddCandidate }) {
  const [mounted, setMounted] = useState(false);
  const [candidateForm, setCandidateForm] = useState({
    name: "",
    email: "",
    phone: "",
    experience: "",
    currentCompany: "",
    source: "LinkedIn",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!candidateForm.name || !candidateForm.email) return;

    onAddCandidate({
      ...candidateForm,
      id: `cand-${Date.now()}`,
    });

    setCandidateForm({
      name: "",
      email: "",
      phone: "",
      experience: "",
      currentCompany: "",
      source: "LinkedIn",
    });
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-xl border border-border shadow-xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-100 text-surface-700 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-900">Add candidate to pipeline</h2>
              <p className="text-xs text-surface-500">
                Position: <strong className="text-surface-700">{activeJob?.title}</strong>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-surface-900 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              placeholder="e.g. Rahul Sharma"
              value={candidateForm.name}
              onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <Input
                type="email"
                required
                placeholder="rahul@example.com"
                value={candidateForm.email}
                onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">
                Phone Number
              </label>
              <Input
                placeholder="+91 98765 43210"
                value={candidateForm.phone}
                onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">
                Total Experience
              </label>
              <Input
                placeholder="e.g. 4.5 yrs"
                value={candidateForm.experience}
                onChange={(e) => setCandidateForm({ ...candidateForm, experience: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-surface-900 mb-1">
                Current Company
              </label>
              <Input
                placeholder="e.g. Infosys, TCS"
                value={candidateForm.currentCompany}
                onChange={(e) =>
                  setCandidateForm({ ...candidateForm, currentCompany: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-900 mb-1">
              Candidate Source
            </label>
            <select
              value={candidateForm.source}
              onChange={(e) => setCandidateForm({ ...candidateForm, source: e.target.value })}
              className="w-full text-xs rounded-xl border border-border bg-white px-3 py-2 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              <option value="LinkedIn">LinkedIn</option>
              <option value="Referral">Internal Employee Referral</option>
              <option value="Naukri">Naukri.com</option>
              <option value="Careers page">Direct Careers Portal</option>
              <option value="Agency">Recruitment Agency</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Add to Applied Stage
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
