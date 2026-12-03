"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import Input from "@/components/ui/Input";
import {
  Archive,
  ArrowRight,
  Briefcase,
  Building2,
  ChevronRight,
  Filter,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";

export default function JobsDirectory({
  jobs,
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  statusFilter,
  onStatusChange,
  onSelectJob,
  onOpenAddJob,
  onOpenArchiveJob,
}) {
  const departments = ["All", ...new Set(jobs.map((j) => j.category || "Engineering"))];

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) => {
    const jobCategory = job.category || "Engineering";
    const matchesSearch =
      !normalizedSearch ||
      (job.id || "").toLowerCase().includes(normalizedSearch) ||
      (job.title || "").toLowerCase().includes(normalizedSearch) ||
      (job.location || "").toLowerCase().includes(normalizedSearch) ||
      jobCategory.toLowerCase().includes(normalizedSearch);
    const matchesDept = departmentFilter === "All" || jobCategory === departmentFilter;
    const matchesStatus = statusFilter === "All" || job.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Jobs &amp; Pipelines</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage active job requisitions, hiring pipelines, and applicant workflows across
            departments.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenAddJob}
          className="shadow-xs text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Create Job Requisition
        </Button>
      </div>

      {/* Quick Metrics Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500 block">Active openings</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {jobs.filter((j) => j.status === "Active").length}
            </span>
            <span className="text-xs text-slate-500 font-medium">positions</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500 block">Total in pipeline</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-blue-600">
              {jobs.reduce((acc, j) => acc + (j.activeCandidates || 0), 0)}
            </span>
            <span className="text-xs text-slate-500 font-medium">candidates</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500 block">Total vacancies</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {jobs.reduce((acc, j) => acc + (j.openings || 1), 0)}
            </span>
            <span className="text-xs text-slate-500 font-medium">openings</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500 block">Interviews scheduled</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {jobs.reduce(
                (acc, j) => acc + (j.pipelineCounts?.tech || 0) + (j.pipelineCounts?.hr || 0),
                0,
              )}
            </span>
            <span className="text-xs text-slate-500 font-medium">scheduled</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search jobs by title, department, or location..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full text-xs rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Department:</span>
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium cursor-pointer transition-colors"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium cursor-pointer transition-colors"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Draft">Drafts Only</option>
            <option value="Archived">Archived Only</option>
          </select>
        </div>
      </div>

      {/* Jobs Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.length === 0 ? (
          <div className="col-span-full">
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
              <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">No Job Requisitions Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                No jobs matched your search criteria. Try clearing filters or create a new job.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={onOpenAddJob}
                className="mt-4 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Create New Job
              </Button>
            </Card>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div
              key={job.id}
              onClick={() => onSelectJob(job.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectJob(job.id);
                }
              }}
              className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-xs transition-[border-color,box-shadow] duration-150 cursor-pointer relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {job.category || "Engineering"}
                    </span>
                    <CopyIdBadge id={job.id} />
                    <Badge
                      variant={
                        job.status === "Active"
                          ? "success"
                          : job.status === "Draft"
                            ? "warning"
                            : "neutral"
                      }
                      size="sm"
                    >
                      {job.status}
                    </Badge>
                    {job.status === "Archived" && job.archiveReason && (
                      <span
                        className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded truncate max-w-[220px]"
                        title={job.archiveReason}
                      >
                        Reason: {job.archiveReason}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {job.title}
                  </h3>
                </div>

                <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-800 flex items-center justify-center transition-colors shrink-0 border border-slate-200">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              {/* Meta information */}
              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-2.5 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {job.location}
                </span>
                <span className="text-slate-300">&bull;</span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <strong className="text-slate-900">{job.openings}</strong>{" "}
                  {job.openings === 1 ? "opening" : "openings"}
                </span>
                {job.experience && (
                  <>
                    <span className="text-slate-300">&bull;</span>
                    <span>{job.experience}</span>
                  </>
                )}
                {job.owner && (
                  <>
                    <span className="text-slate-300">&bull;</span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 text-xs">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        By:{" "}
                        <strong className="text-slate-900 font-semibold">
                          {job.owner.name || job.owner.email}
                        </strong>
                      </span>
                      <span className="text-[10px] font-mono uppercase bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-semibold ml-0.5">
                        {job.owner.role}
                      </span>
                    </span>
                  </>
                )}
              </div>

              {/* Skills Tags */}
              {job.mustHaveSkills && job.mustHaveSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {job.mustHaveSkills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.mustHaveSkills.length > 4 && (
                    <span className="text-xs text-slate-500 self-center font-mono">
                      +{job.mustHaveSkills.length - 4} more
                    </span>
                  )}
                </div>
              )}

              {/* Pipeline summary pill breakdown */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-bold text-blue-600 font-mono tabular-nums">
                    {job.activeCandidates} Active
                  </span>
                  <span className="text-slate-500 font-medium">in pipeline</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {job.status !== "Archived" ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenArchiveJob?.(job);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-amber-700 px-2 py-1 rounded hover:bg-amber-50 transition-colors cursor-pointer"
                      title="Archive this job requisition with a reason"
                    >
                      <Archive className="w-3 h-3 text-slate-500" />
                      Archive
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                      <Archive className="w-3 h-3 text-slate-500" />
                      Archived
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectJob(job.id, "details");
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-600 px-2 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                    title="View & Edit Job Details & Screening Questions"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-slate-500" />
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
