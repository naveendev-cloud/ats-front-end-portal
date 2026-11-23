"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROUTES } from "@/constants/routes.constant";
import { useGetPublicJobsQuery } from "@/store/api/jobsApi";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Users2,
  X,
} from "lucide-react";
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

  const clearFilters = () => {
    setSearch("");
    setDepartment("All departments");
    setLocation("All locations");
    setType("All types");
  };

  const hasActiveFilters =
    search ||
    department !== "All departments" ||
    location !== "All locations" ||
    type !== "All types";

  return (
    <div className="space-y-10">
      {/* Hero Header - Modern Architectural Tech Hero */}
      <section className="relative rounded-3xl border border-slate-200/90 bg-white/95 p-8 sm:p-12 shadow-sm overflow-hidden backdrop-blur-xs">
        {/* Ambient Top Diffusion */}
        <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-gradient-to-bl from-blue-600/8 via-sky-500/4 to-transparent blur-2xl pointer-events-none" />
        <div className="absolute inset-0 bg-dot-pattern opacity-40 pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-semibold tracking-tight shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600" />
            </span>
            <span>Suffescom Engineering &middot; We are hiring exceptional talent</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Build systems that scale. <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Work with world-class engineers.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-2xl">
            Explore open engineering positions. Direct technical rounds with staff architects,
            structured pipelines, zero algorithmic black-boxes, and transparent 48-hour feedback cycles.
          </p>

          {/* Value Pillars Modern Bento Ribbon */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 text-xs text-slate-700">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/60 font-medium">
              <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span className="truncate">4-Stage Fast Track</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/60 font-medium">
              <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Users2 className="w-4 h-4" />
              </div>
              <span className="truncate">Staff Eng Panels</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/60 font-medium">
              <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <span className="truncate">Hybrid / Remote</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/60 font-medium">
              <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <span className="truncate">48h Offer Turnaround</span>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Filter Command Island */}
      <section className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white/90 backdrop-blur-md shadow-sm space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search roles or skills (e.g. React, Node.js)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all shadow-2xs font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Department Dropdown */}
          <div>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 cursor-pointer font-medium shadow-2xs transition-all"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Location Dropdown */}
          <div>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 cursor-pointer font-medium shadow-2xs transition-all"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Employment Type Dropdown */}
          <div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 cursor-pointer font-medium shadow-2xs transition-all"
            >
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count & Reset Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <div className="text-slate-500">
            Showing <span className="font-bold text-slate-900 font-mono tabular-nums">{filtered.length}</span> open{" "}
            {filtered.length === 1 ? "position" : "positions"}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs space-y-4 animate-pulse"
            >
              <div className="h-4 bg-slate-200 rounded w-1/4" />
              <div className="h-6 bg-slate-200 rounded w-3/4" />
              <div className="h-4 bg-slate-100 rounded w-1/2" />
              <div className="h-12 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-xl bg-white p-8 shadow-xs">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-900">No positions match your search</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your keyword, department, or location filters to see open opportunities.
          </p>
          <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
            Clear all filters
          </Button>
        </div>
      )}

      {/* Jobs Grid */}
      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((job) => {
            const targetUrl = ROUTES.JOB_DETAIL(job.slug || job.id);
            return (
              <Card
                key={job.id}
                className="p-6 sm:p-7 border border-slate-200/90 rounded-2xl bg-white flex flex-col justify-between space-y-5 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 group relative"
              >
                {/* Top Role Header */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60 uppercase tracking-wider font-mono">
                      {job.category || job.department || "Engineering"}
                    </span>
                    <span className="text-xs text-slate-400 font-medium font-mono">{job.posted}</span>
                  </div>

                  <Link href={targetUrl} className="block">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight leading-snug">
                      {job.title}
                    </h2>
                  </Link>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {job.experience}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md text-slate-600">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {job.type}
                    </span>
                    {job.salaryBand && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
                        {job.salaryBand}
                      </span>
                    )}
                  </div>

                  {/* Skills tags */}
                  {job.mustHaveSkills && job.mustHaveSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.mustHaveSkills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-semibold font-mono px-2 py-0.5 rounded-md bg-slate-100/90 text-slate-700 border border-slate-200/70"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.mustHaveSkills.length > 5 && (
                        <span className="text-[11px] text-slate-400 self-center font-mono">
                          +{job.mustHaveSkills.length - 5}
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-0.5 font-normal">
                    {job.description}
                  </p>
                </div>

                {/* Bottom Action Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">
                    {job.questionsCount > 0
                      ? `${job.questionsCount} screening questions`
                      : "Direct application"}
                  </span>

                  <Link href={targetUrl}>
                    <Button
                      variant="primary"
                      size="sm"
                      className="group-hover:translate-x-0.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <span>View &amp; Apply</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1 text-white/90 group-hover:translate-x-0.5 transition-transform" />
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
