"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { Briefcase, Filter, Plus, Search } from "lucide-react";
import { useState } from "react";

const MOCK_JOBS = [
  {
    id: "job-1",
    title: "Senior Full Stack Engineer",
    department: "Engineering",
    owner: "Gaurav Kumar (HR)",
    openings: 2,
    candidatesCount: 38,
    status: "Open",
  },
  {
    id: "job-2",
    title: "Lead Frontend Developer",
    department: "Engineering",
    owner: "Pooja Sharma (HR)",
    openings: 1,
    candidatesCount: 24,
    status: "Open",
  },
  {
    id: "job-3",
    title: "Technical Talent Acquisition Specialist",
    department: "Human Resources",
    owner: "Admin User",
    openings: 1,
    candidatesCount: 15,
    status: "Open",
  },
  {
    id: "job-4",
    title: "Product Designer (UI/UX)",
    department: "Design",
    owner: "Pooja Sharma (HR)",
    openings: 1,
    candidatesCount: 42,
    status: "Draft",
  },
];

export default function StaffJobsPage() {
  const [filterQuery, setFilterQuery] = useState("");

  const filtered = MOCK_JOBS.filter(
    (job) =>
      job.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      job.department.toLowerCase().includes(filterQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">
            Requisitions & Pipelines
          </h1>
          <p className="text-xs text-surface-500 mt-1">
            Manage job requisitions, view stages, and monitor candidate inflow.
          </p>
        </div>
        <Button variant="primary" size="md">
          <Plus className="w-4 h-4 mr-1.5" />
          Create Requisition
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Filter requisitions..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-3.5 h-3.5 mr-1.5" />
          Filter Status
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-50 text-surface-600 font-semibold">
                <th className="p-3.5 pl-5">Requisition Title</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Recruiter / Owner</th>
                <th className="p-3.5 text-center">Openings</th>
                <th className="p-3.5 text-center">Active Pipeline</th>
                <th className="p-3.5 pr-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-surface-800">
              {filtered.map((job) => (
                <tr
                  key={job.id}
                  className="hover:bg-surface-50/80 transition-colors cursor-pointer"
                >
                  <td className="p-3.5 pl-5 font-bold text-surface-900 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-brand" />
                    <span>{job.title}</span>
                  </td>
                  <td className="p-3.5 text-surface-600">{job.department}</td>
                  <td className="p-3.5 text-surface-600">{job.owner}</td>
                  <td className="p-3.5 text-center font-semibold">{job.openings}</td>
                  <td className="p-3.5 text-center">
                    <span className="font-semibold text-brand px-2 py-0.5 rounded-full bg-brand-50 border border-brand-200">
                      {job.candidatesCount} candidates
                    </span>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <Badge variant={job.status === "Open" ? "success" : "neutral"}>
                      {job.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
