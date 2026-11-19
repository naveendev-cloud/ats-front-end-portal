"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import CTCMaskView from "@/features/candidates/components/CTCMaskView";
import { Download, Eye, Filter, Search, UserCheck, X } from "lucide-react";
import { useState } from "react";

const MOCK_CANDIDATES = [
  {
    id: "cand-1",
    name: "Aman Sharma",
    email: "aman.sharma@example.com",
    phone: "+91 98765 43210",
    role: "Senior Full Stack Engineer",
    current_company: "Tech Mahindra",
    experience: "5.5 years",
    current_ctc: 1600000,
    expected_ctc: 2200000,
    notice_period: "30 Days",
    stage: "Technical Interview",
    source: "Careers Page",
    appliedDate: "Nov 18, 2026",
  },
  {
    id: "cand-2",
    name: "Rohan Verma",
    email: "rohan.v@example.com",
    phone: "+91 98123 45678",
    role: "Lead Frontend Developer",
    current_company: "Cognizant",
    experience: "6.0 years",
    current_ctc: 1850000,
    expected_ctc: 2500000,
    notice_period: "Immediate",
    stage: "HR Round",
    source: "LinkedIn",
    appliedDate: "Nov 17, 2026",
  },
  {
    id: "cand-3",
    name: "Simran Kaur",
    email: "simran.k@example.com",
    phone: "+91 97890 12345",
    role: "Senior Full Stack Engineer",
    current_company: "Infosys",
    experience: "4.0 years",
    current_ctc: 1200000,
    expected_ctc: 1700000,
    notice_period: "60 Days",
    stage: "Resume Screening",
    source: "Employee Referral",
    appliedDate: "Nov 19, 2026",
  },
];

export default function StaffCandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = MOCK_CANDIDATES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">Candidate Pipeline</h1>
          <p className="text-xs text-surface-500 mt-1">
            Review active applicants, inspect credentials, and transition pipeline stages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-3.5 h-3.5 mr-1.5" />
            Filter Stages
          </Button>
        </div>
      </div>

      <div className="max-w-md">
        <Input
          placeholder="Search candidates by name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Candidates Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-50 text-surface-600 font-semibold">
                <th className="p-3.5 pl-5">Candidate Name</th>
                <th className="p-3.5">Applied Role</th>
                <th className="p-3.5">Experience</th>
                <th className="p-3.5">Compensation (Role Guarded)</th>
                <th className="p-3.5">Stage</th>
                <th className="p-3.5 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-surface-800">
              {filtered.map((candidate) => (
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
                      {candidate.email}
                    </div>
                  </td>
                  <td className="p-3.5 font-medium text-surface-700">{candidate.role}</td>
                  <td className="p-3.5 text-surface-600">{candidate.experience}</td>
                  <td className="p-3.5">
                    <CTCMaskView
                      currentCtc={candidate.current_ctc}
                      expectedCtc={candidate.expected_ctc}
                    />
                  </td>
                  <td className="p-3.5">
                    <Badge variant="warning">{candidate.stage}</Badge>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Candidate Profile Drawer (Side Panel as per Design Guide Page 2 & 6) */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex justify-end">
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
                <p className="text-xs text-surface-500">{selectedCandidate.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100"
                aria-label="Close candidate drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Stage & Contact */}
              <div className="flex items-center justify-between bg-surface-50 p-4 rounded-xl border border-border">
                <div>
                  <span className="text-[11px] text-surface-400 block mb-0.5">Current Stage</span>
                  <div className="flex items-center gap-1.5 font-bold text-surface-900">
                    <UserCheck className="w-4 h-4 text-brand" />
                    <span>{selectedCandidate.stage}</span>
                  </div>
                </div>
                <Button variant="primary" size="sm">
                  Move Next Stage
                </Button>
              </div>

              {/* Profile Details */}
              <div className="space-y-3">
                <h3 className="font-bold text-surface-900 border-b border-border pb-1.5">
                  Contact & Company
                </h3>
                <div className="grid grid-cols-2 gap-3 text-surface-600">
                  <div>
                    <span className="text-surface-400 block">Email:</span>
                    <span className="font-medium text-surface-900">{selectedCandidate.email}</span>
                  </div>
                  <div>
                    <span className="text-surface-400 block">Phone:</span>
                    <span className="font-medium text-surface-900">{selectedCandidate.phone}</span>
                  </div>
                  <div>
                    <span className="text-surface-400 block">Current Organization:</span>
                    <span className="font-medium text-surface-900">
                      {selectedCandidate.current_company}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-400 block">Notice Period:</span>
                    <span className="font-medium text-surface-900">
                      {selectedCandidate.notice_period}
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
                  currentCtc={selectedCandidate.current_ctc}
                  expectedCtc={selectedCandidate.expected_ctc}
                />
              </div>

              {/* Resume Download */}
              <div className="p-4 rounded-xl border border-border bg-surface-50 flex items-center justify-between">
                <span className="font-semibold text-surface-900">Candidate Resume (PDF)</span>
                <Button variant="outline" size="sm">
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
