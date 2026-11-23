"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import {
  Briefcase,
  Building2,
  ChevronRight,
  Filter,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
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
}) {
  const departments = ["All", ...new Set(jobs.map((j) => j.category))];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === "All" || job.category === departmentFilter;
    const matchesStatus = statusFilter === "All" || job.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Jobs & Pipelines</h1>
          <p className="text-xs text-surface-500 mt-1">
            Manage active job requisitions, hiring pipelines, and applicant workflows across
            departments.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenAddJob}
          className="shadow-2xs text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add job
        </Button>
      </div>

      {/* Quick Metrics Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-surface-500 block">Active openings</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-medium font-mono tabular-nums text-surface-900">
              {jobs.filter((j) => j.status === "Active").length}
            </span>
            <span className="text-xs text-surface-400">positions</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-surface-500 block">Total in pipelines</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-medium font-mono tabular-nums text-brand">
              {jobs.reduce((acc, j) => acc + (j.activeCandidates || 0), 0)}
            </span>
            <span className="text-xs text-surface-400">candidates</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-surface-500 block">Total vacancies</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-medium font-mono tabular-nums text-surface-900">
              {jobs.reduce((acc, j) => acc + (j.openings || 1), 0)}
            </span>
            <span className="text-xs text-surface-400">openings</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-surface-500 block">Interviews scheduled</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-medium font-mono tabular-nums text-surface-900">
              {jobs.reduce(
                (acc, j) => acc + (j.pipelineCounts?.tech || 0) + (j.pipelineCounts?.hr || 0),
                0,
              )}
            </span>
            <span className="text-xs text-surface-400">scheduled</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-border shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-surface-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search jobs by title, department, or location..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-surface-500">
            <Filter className="w-3.5 h-3.5 text-surface-400" />
            <span className="hidden sm:inline">Department:</span>
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="text-xs rounded-xl border border-border bg-white px-2.5 py-1.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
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
            className="text-xs rounded-xl border border-border bg-white px-2.5 py-1.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Draft">Drafts Only</option>
          </select>
        </div>
      </div>

      {/* Jobs Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.length === 0 ? (
          <div className="col-span-full">
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
              <div className="h-12 w-12 rounded-full bg-surface-100 text-surface-500 flex items-center justify-center mb-3">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-surface-900">No Job Requisitions Found</h3>
              <p className="text-xs text-surface-500 max-w-sm mt-1">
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
            // biome-ignore lint/a11y/useKeyWithClickEvents: Navigation card wrapper
            <div
              key={job.id}
              onClick={() => onSelectJob(job.id)}
              className="group text-left rounded-2xl border border-border bg-white p-5 shadow-2xs hover:shadow-md hover:border-brand/40 transition-colors cursor-pointer relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-surface-100 text-surface-700">
                      {job.category}
                    </span>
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
                  </div>
                  <h3 className="text-base font-bold text-surface-900 group-hover:text-brand transition-colors">
                    {job.title}
                  </h3>
                </div>

                <div className="w-8 h-8 rounded-full bg-surface-50 text-surface-400 group-hover:bg-brand-50 group-hover:text-brand flex items-center justify-center transition-colors shrink-0">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              {/* Meta information */}
              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-surface-500 mt-3 pt-3 border-t border-border/70">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-surface-400" />
                  {job.location}
                </span>
                <span>&bull;</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-surface-400" />
                  <strong>{job.openings}</strong> {job.openings === 1 ? "opening" : "openings"}
                </span>
                <span>&bull;</span>
                <span>{job.experience}</span>
                {job.salaryBand && (
                  <>
                    <span>&bull;</span>
                    <span className="font-medium text-surface-700">{job.salaryBand}</span>
                  </>
                )}
              </div>

              {/* Skills Tags */}
              {job.mustHaveSkills && job.mustHaveSkills.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {job.mustHaveSkills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2 py-0.5 rounded-md bg-surface-50 text-surface-600 border border-border"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.mustHaveSkills.length > 4 && (
                    <span className="text-xs text-surface-400 self-center font-mono tabular-nums">
                      +{job.mustHaveSkills.length - 4} more
                    </span>
                  )}
                </div>
              )}

              {/* Pipeline summary pill breakdown */}
              <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-medium text-brand font-mono tabular-nums">{job.activeCandidates} Active</span>
                  <span className="text-surface-400">in pipeline</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectJob(job.id, "details");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-surface-600 hover:text-brand px-2 py-1 rounded-md hover:bg-surface-100 transition-colors cursor-pointer"
                    title="View & Edit Job Details & Screening Questions"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-surface-400" />
                    Details & screening
                  </button>

                  <span className="text-xs text-surface-400">&bull;</span>
                  <span className="text-xs text-surface-400">Posted {job.posted}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
