"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import { useGetPublicJobsQuery } from "@/store/api/jobsApi";
import { Briefcase, Building, Clock, MapPin, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function CareersPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [location, setLocation] = useState("All locations");
  const [type, setType] = useState("All types");

  // RTK Query: Live Active Jobs from ATS Backend
  const { data: publicJobs, isLoading } = useGetPublicJobsQuery({
    search: search || undefined,
  });

  const jobs = publicJobs || [];

  // Extract dynamic categories & locations from live data
  const departments = [
    "All departments",
    ...Array.from(new Set(jobs.map((j) => j.category || j.department).filter(Boolean))),
  ];

  const locations = [
    "All locations",
    ...Array.from(
      new Set(
        jobs.map((j) => (j.location?.includes("Remote") ? "Remote" : j.location)).filter(Boolean),
      ),
    ),
  ];

  const types = ["All types", ...Array.from(new Set(jobs.map((j) => j.type).filter(Boolean)))];

  const filtered = jobs.filter((job) => {
    const jobDept = (job.category || job.department || "").toLowerCase();
    const matchesDept = department === "All departments" || jobDept === department.toLowerCase();

    const matchesLoc =
      location === "All locations" || job.location.toLowerCase().includes(location.toLowerCase());

    const matchesType = type === "All types" || job.type?.toLowerCase() === type.toLowerCase();

    return matchesDept && matchesLoc && matchesType;
  });

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="space-y-3 pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand/20 text-brand text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Careers at Suffescom
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-surface-900 tracking-tight">
          Join our world-class engineering team
        </h1>
        <p className="text-sm sm:text-base text-surface-500 font-normal max-w-2xl leading-relaxed">
          Explore open positions across engineering, design, and architecture. Apply in minutes with
          transparent hiring stages and direct communication.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl border border-border bg-white shadow-2xs">
        <div>
          <label className="block text-xs font-semibold text-surface-700 mb-1.5">
            Search roles or skills
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-surface-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="e.g. Node.js, React, Designer"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-700 mb-1.5">Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full py-2 px-3 text-xs rounded-xl border border-border bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-700 mb-1.5">Location</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full py-2 px-3 text-xs rounded-xl border border-border bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-700 mb-1.5">
            Employment Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full py-2 px-3 text-xs rounded-xl border border-border bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-medium text-surface-500 pt-1">
        <span>
          Showing <strong className="text-surface-900">{filtered.length}</strong> open{" "}
          {filtered.length === 1 ? "position" : "positions"}
        </span>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-6 rounded-2xl border border-border bg-white shadow-2xs space-y-4 animate-pulse"
            >
              <div className="h-4 bg-surface-200 rounded w-1/4" />
              <div className="h-6 bg-surface-200 rounded w-3/4" />
              <div className="h-4 bg-surface-100 rounded w-1/2" />
              <div className="h-12 bg-surface-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-12 border border-dashed border-border rounded-2xl bg-white p-8">
          <Briefcase className="w-10 h-10 text-surface-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-surface-900">No positions match your search</h3>
          <p className="text-xs text-surface-500 mt-1 max-w-sm mx-auto">
            Try adjusting your department, location, or keyword filters to find open opportunities.
          </p>
        </div>
      )}

      {/* Dynamic 2-Column Grid of Jobs */}
      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((job) => {
            const targetUrl = ROUTES.JOB_DETAIL(job.slug || job.id);
            return (
              <Card
                key={job.id}
                className="p-6 border border-border rounded-2xl bg-white flex flex-col justify-between space-y-4 hover:border-brand/40 hover:shadow-md transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-brand-50 text-brand">
                      {job.category || job.department || "Engineering"}
                    </span>
                    <span className="text-[11px] text-surface-400 font-medium">{job.posted}</span>
                  </div>

                  <Link href={targetUrl} className="block">
                    <h2 className="text-lg font-bold text-surface-900 leading-tight group-hover:text-brand transition-colors">
                      {job.title}
                    </h2>
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-surface-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-surface-400" />
                      {job.location}
                    </span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-surface-400" />
                      {job.experience}
                    </span>
                    <span>&bull;</span>
                    <span>{job.type}</span>
                  </div>

                  {job.mustHaveSkills && job.mustHaveSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.mustHaveSkills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-surface-100 text-surface-700"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.mustHaveSkills.length > 4 && (
                        <span className="text-[10px] text-surface-400 self-center">
                          +{job.mustHaveSkills.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-surface-600 line-clamp-2 leading-relaxed pt-1">
                    {job.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/70">
                  <span className="text-[11px] text-surface-400">
                    {job.questionsCount > 0
                      ? `${job.questionsCount} screening questions`
                      : "Direct application"}
                  </span>

                  <Link href={targetUrl}>
                    <Button
                      variant="primary"
                      size="sm"
                      className="px-4 py-1.5 text-xs rounded-lg font-semibold cursor-pointer"
                    >
                      View Role & Apply
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
