"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import CTCMaskView from "@/features/candidates/components/CTCMaskView";
import { useGetCandidatesQuery } from "@/store/api/jobsApi";
import { Download, Eye, Filter, Search, UserCheck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function StaffCandidatesPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Live Query from MySQL Database via RTK Query
  const { data: candidates = [], isLoading } = useGetCandidatesQuery({
    search: search || undefined,
  });

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">
            Candidates Directory
          </h1>
          <p className="text-xs text-surface-500 mt-1">
            Global talent pool with strict role-based CTC confidentiality enforcement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="neutral" size="md">
            Total Candidates: {candidates.length}
          </Badge>
        </div>
      </div>

      <div className="max-w-md">
        <Input
          placeholder="Search candidates by name, email, or organization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Candidates Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="py-16 text-center text-xs text-surface-500">
              No candidates found matching your search.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-50 text-surface-600 font-semibold">
                  <th className="p-3.5 pl-5">Candidate Name</th>
                  <th className="p-3.5">Recent Job Requisition</th>
                  <th className="p-3.5">Experience</th>
                  <th className="p-3.5">Compensation (Role Guarded)</th>
                  <th className="p-3.5">Pipeline Stage</th>
                  <th className="p-3.5 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-surface-800">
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
                    className="hover:bg-surface-50/80 transition-colors cursor-pointer"
                  >
                    <td className="p-3.5 pl-5 font-bold text-surface-900">
                      <div>{candidate.name}</div>
                      <div className="text-[11px] font-normal text-surface-400">
                        {candidate.email} &bull; {candidate.currentCompany}
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-surface-700">{candidate.recentJob}</td>
                    <td className="p-3.5 text-surface-600">{candidate.experience}</td>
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
                      <Link
                        href={`/candidates/${candidate.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-surface-700 hover:bg-surface-100 hover:text-brand transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 mr-0.5" />
                        Full Profile
                      </Link>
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
              className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity border-none cursor-default"
              onClick={() => setSelectedCandidate(null)}
              aria-label="Close candidate drawer backdrop"
            />
            <div className="relative w-full max-w-lg bg-white shadow-xl h-full flex flex-col z-10 border-l border-border overflow-y-auto">
              {/* Drawer Header */}
              <div className="p-5 border-b border-border flex items-center justify-between sticky top-0 bg-white z-10">
                <div>
                  <h2 className="text-base font-bold text-surface-900">{selectedCandidate.name}</h2>
                  <p className="text-xs text-surface-500">{selectedCandidate.recentJob}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 cursor-pointer"
                  aria-label="Close candidate drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="p-6 space-y-6 flex-1 text-xs">
                {/* Stage & Full Page Link */}
                <div className="flex items-center justify-between bg-surface-50 p-4 rounded-xl border border-border">
                  <div>
                    <span className="text-[11px] text-surface-400 block mb-0.5">Current Stage</span>
                    <div className="flex items-center gap-1.5 font-bold text-surface-900">
                      <UserCheck className="w-4 h-4 text-brand" />
                      <span>{selectedCandidate.recentStage}</span>
                    </div>
                  </div>
                  <Link
                    href={`/candidates/${selectedCandidate.id}`}
                    className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:bg-brand-600 transition-colors"
                  >
                    Open Full Profile ↗
                  </Link>
                </div>

                {/* Profile Details */}
                <div className="space-y-3">
                  <h3 className="font-bold text-surface-900 border-b border-border pb-1.5">
                    Contact & Company
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-surface-600">
                    <div>
                      <span className="text-surface-400 block">Email:</span>
                      <span className="font-medium text-surface-900">
                        {selectedCandidate.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-surface-400 block">Phone:</span>
                      <span className="font-medium text-surface-900">
                        {selectedCandidate.phone}
                      </span>
                    </div>
                    <div>
                      <span className="text-surface-400 block">Current Organization:</span>
                      <span className="font-medium text-surface-900">
                        {selectedCandidate.currentCompany}
                      </span>
                    </div>
                    <div>
                      <span className="text-surface-400 block">Notice Period:</span>
                      <span className="font-medium text-surface-900">
                        {selectedCandidate.noticePeriod} days
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compensation Details Guarded */}
                <div className="space-y-3">
                  <h3 className="font-bold text-surface-900 border-b border-border pb-1.5">
                    Compensation (HR Confidential)
                  </h3>
                  <CTCMaskView
                    currentCtc={selectedCandidate.currentCtc}
                    expectedCtc={selectedCandidate.expectedCtc}
                  />
                </div>

                {/* Resume Download */}
                <div className="p-4 rounded-xl border border-border bg-surface-50 flex items-center justify-between">
                  <span className="font-semibold text-surface-900">Candidate Resume (PDF)</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => alert("Downloading resume from secure S3...")}
                  >
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
