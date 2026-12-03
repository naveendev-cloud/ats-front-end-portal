"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import Input from "@/components/ui/Input";
import { ROLES } from "@/constants/permissions.constant";
import CTCMaskView from "@/features/candidates/components/CTCMaskView";
import { useDeleteCandidateMutation, useGetCandidatesQuery } from "@/store/api/jobsApi";
import { selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import {
  ArrowRight,
  Download,
  Eye,
  Filter,
  Search,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";

export default function StaffCandidatesPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || ROLES.INTERVIEWER;
  const canDeleteCandidate = currentRole === ROLES.ADMIN || currentRole === ROLES.HR;

  // Live Query from MySQL Database via RTK Query
  const { data: candidates = [], isLoading } = useGetCandidatesQuery({
    search: search || undefined,
  });
  const [deleteCandidate, { isLoading: isDeleting }] = useDeleteCandidateMutation();

  const handleDeleteCandidate = (e, candidate) => {
    e.stopPropagation();
    setDeleteError("");
    setCandidateToDelete(candidate);
  };

  const handleConfirmDelete = async () => {
    if (!candidateToDelete) return;
    setDeleteError("");
    try {
      await deleteCandidate(candidateToDelete.id).unwrap();
      if (selectedCandidate?.id === candidateToDelete.id) {
        setSelectedCandidate(null);
      }
      setCandidateToDelete(null);
    } catch (err) {
      setDeleteError(err?.data?.error?.message || "Failed to delete candidate");
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Candidates Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global applicant directory with automated role-based CTC confidentiality enforcement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200/60 font-mono">
            {candidates.length} Profiles
          </span>
        </div>
      </div>

      <div className="max-w-md">
        <Input
          placeholder="Search candidates by name, email, or organization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Candidates Table */}
      <Card className="p-0 overflow-hidden border border-slate-200 shadow-xs">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No candidates found matching your search.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 pl-5">Candidate Name</th>
                  <th className="p-3.5">Recent Requisition</th>
                  <th className="p-3.5">Experience</th>
                  <th className="p-3.5">Compensation (Guarded)</th>
                  <th className="p-3.5">Pipeline Stage</th>
                  <th className="p-3.5 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {candidates.map((candidate) => (
                  <tr
                    key={candidate.id}
                    tabIndex={0}
                    onClick={() => setSelectedCandidate(candidate)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedCandidate(candidate);
                      }
                    }}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="p-3.5 pl-5 font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      <div>{candidate.name}</div>
                      <div className="text-[11px] font-normal text-slate-400 font-mono">
                        {candidate.email} &bull; {candidate.currentCompany}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5 font-normal">
                        <CopyIdBadge id={candidate.id} label="ID" />
                        {candidate.applicationId && (
                          <CopyIdBadge id={candidate.applicationId} label="App" />
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-700">{candidate.recentJob}</td>
                    <td className="p-3.5 text-slate-600 font-mono">{candidate.experience}</td>
                    <td className="p-3.5">
                      <CTCMaskView
                        currentCtc={candidate.currentCtc}
                        expectedCtc={candidate.expectedCtc}
                      />
                    </td>
                    <td className="p-3.5">
                      <Badge variant="warning">{candidate.recentStage}</Badge>
                    </td>
                    <td className="p-3.5 pr-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/candidates/${candidate.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-blue-600 transition-colors shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5 mr-0.5 text-slate-400" />
                          Full Profile
                        </Link>
                        {canDeleteCandidate && (
                          <button
                            type="button"
                            title="Delete candidate"
                            onClick={(e) => handleDeleteCandidate(e, candidate)}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Candidate Profile Drawer */}
      {selectedCandidate &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex justify-end overflow-hidden animate-in fade-in duration-200">
            <button
              type="button"
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity border-none cursor-default"
              onClick={() => setSelectedCandidate(null)}
              aria-label="Close candidate drawer backdrop"
            />
            <div className="relative w-full max-w-lg bg-white shadow-xl h-full flex flex-col z-10 border-l border-slate-200 overflow-y-auto">
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedCandidate.name}</h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedCandidate.recentJob}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close candidate drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="p-6 space-y-6 flex-1">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <span className="text-xs font-bold text-slate-900 block">Candidate Dossier</span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Email</span>
                      <span className="font-semibold text-slate-900 font-mono">
                        {selectedCandidate.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Company</span>
                      <span className="font-semibold text-slate-900">
                        {selectedCandidate.currentCompany}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Experience</span>
                      <span className="font-semibold text-slate-900 font-mono">
                        {selectedCandidate.experience}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Current Stage</span>
                      <span className="font-semibold text-slate-900">
                        {selectedCandidate.recentStage}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
                  <span className="text-xs font-bold text-slate-900 block">
                    Compensation (Confidential)
                  </span>
                  <CTCMaskView
                    currentCtc={selectedCandidate.currentCtc}
                    expectedCtc={selectedCandidate.expectedCtc}
                  />
                </div>

                <div className="pt-2">
                  <Link
                    href={`/candidates/${selectedCandidate.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors"
                  >
                    <span>Open Comprehensive Profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {mounted &&
        candidateToDelete &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Delete Candidate</h3>
              <p className="text-xs text-slate-600">
                Delete candidate &ldquo;{candidateToDelete.name}&rdquo; and all their applications?
              </p>
              {deleteError && <p className="text-xs text-rose-600 font-medium">{deleteError}</p>}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCandidateToDelete(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
