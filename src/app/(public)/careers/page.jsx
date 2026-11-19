"use client";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import { Briefcase, Building, ChevronRight, Clock, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const SAMPLE_JOBS = [
  {
    id: "job-1",
    slug: "senior-full-stack-engineer",
    title: "Senior Full Stack Engineer",
    department: "Engineering",
    location: "Mohali, Punjab (Hybrid)",
    type: "Full-time",
    experience: "4-7 years",
    postedDate: "2 days ago",
  },
  {
    id: "job-2",
    slug: "frontend-react-lead",
    title: "Lead Frontend Developer (React / Next.js)",
    department: "Engineering",
    location: "Mohali, Punjab (On-site)",
    type: "Full-time",
    experience: "5+ years",
    postedDate: "3 days ago",
  },
  {
    id: "job-3",
    slug: "technical-recruiter",
    title: "Technical Talent Acquisition Specialist",
    department: "Human Resources",
    location: "Remote / Hybrid",
    type: "Full-time",
    experience: "2-5 years",
    postedDate: "1 week ago",
  },
  {
    id: "job-4",
    slug: "qa-automation-engineer",
    title: "QA Automation Engineer (Cypress / Playwright)",
    department: "Quality Assurance",
    location: "Mohali, Punjab",
    type: "Full-time",
    experience: "3-6 years",
    postedDate: "4 days ago",
  },
];

const DEPARTMENTS = ["All", "Engineering", "Human Resources", "Quality Assurance"];

export default function CareersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  const filteredJobs = SAMPLE_JOBS.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "All" || job.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="text-center py-6 sm:py-10 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-surface-900 tracking-tight">
          Build the Future with Suffescom
        </h1>
        <p className="mt-3 text-sm sm:text-base text-surface-500">
          Explore open opportunities across engineering, product, and talent teams. Find your next
          career milestone.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="max-w-xl mx-auto">
          <Input
            placeholder="Search by job title or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-surface-400" />}
            className="text-base py-3"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setSelectedDept(dept)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                selectedDept === dept
                  ? "bg-brand text-white border-brand shadow-xs"
                  : "bg-white text-surface-600 border-border hover:bg-surface-100"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Count & Listing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-surface-500 px-1">
          <span>{filteredJobs.length} Open Opportunities</span>
        </div>

        {filteredJobs.length === 0 ? (
          <Card className="text-center py-12 border-dashed">
            <Briefcase className="w-8 h-8 text-surface-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-surface-900">No positions found</h3>
            <p className="text-xs text-surface-500 mt-1">
              Try adjusting your search query or department filter.
            </p>
          </Card>
        ) : (
          filteredJobs.map((job) => (
            <Link key={job.id} href={ROUTES.JOB_DETAIL(job.slug)} className="block group">
              <Card className="hover:border-brand-300 hover:shadow-sm transition-all duration-150">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-surface-900 group-hover:text-brand transition-colors">
                      {job.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-surface-500">
                      <span className="flex items-center gap-1">
                        <Building className="w-3.5 h-3.5" />
                        {job.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {job.experience}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <Badge variant="neutral">{job.type}</Badge>
                    <span className="text-xs text-surface-400">{job.postedDate}</span>
                    <div className="h-8 w-8 rounded-full bg-surface-100 flex items-center justify-center text-surface-400 group-hover:bg-brand-50 group-hover:text-brand transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
