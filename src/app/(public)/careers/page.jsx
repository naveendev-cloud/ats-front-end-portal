"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import Link from "next/link";
import { useState } from "react";

const JOBS_DATA = [
  {
    id: "job-1",
    slug: "senior-nodejs-developer",
    title: "Senior Node.js developer",
    category: "Engineering",
    location: "Remote",
    type: "Full-time",
    experience: "4 to 7 years",
    description: "Build the APIs and background services behind our client products.",
    posted: "Posted 3 days ago",
  },
  {
    id: "job-2",
    slug: "frontend-developer-react",
    title: "Frontend developer (React)",
    category: "Engineering",
    location: "Hybrid",
    type: "Full-time",
    experience: "3 to 5 years",
    description: "Turn designs into fast, accessible interfaces for web applications.",
    posted: "Posted 5 days ago",
  },
  {
    id: "job-3",
    slug: "devops-engineer",
    title: "DevOps engineer",
    category: "Engineering",
    location: "On site",
    type: "Full-time",
    experience: "3 to 6 years",
    description: "Run our AWS environments, pipelines, and monitoring.",
    posted: "Posted 1 week ago",
  },
  {
    id: "job-4",
    slug: "product-designer",
    title: "Product designer",
    category: "Design",
    location: "Remote",
    type: "Full-time",
    experience: "2 to 5 years",
    description: "Design screens and flows from first sketch to shipped product.",
    posted: "Posted 1 week ago",
  },
  {
    id: "job-5",
    slug: "digital-marketing-executive",
    title: "Digital marketing executive",
    category: "Marketing",
    location: "On site",
    type: "Full-time",
    experience: "1 to 3 years",
    description: "Plan and run campaigns that bring in new client enquiries.",
    posted: "Posted 2 weeks ago",
  },
  {
    id: "job-6",
    slug: "qa-engineer",
    title: "QA engineer",
    category: "Engineering",
    location: "Hybrid",
    type: "Contract",
    experience: "2 to 4 years",
    description: "Own test plans and automated checks across our projects.",
    posted: "Posted 2 weeks ago",
  },
];

export default function CareersPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [location, setLocation] = useState("All locations");
  const [type, setType] = useState("All types");

  const filtered = JOBS_DATA.filter((job) => {
    const matchesSearch =
      !search ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.description.toLowerCase().includes(search.toLowerCase());

    const matchesDept =
      department === "All departments" || job.category.toLowerCase() === department.toLowerCase();

    const matchesLoc =
      location === "All locations" || job.location.toLowerCase() === location.toLowerCase();

    const matchesType = type === "All types" || job.type.toLowerCase() === type.toLowerCase();

    return matchesSearch && matchesDept && matchesLoc && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Title Block matching PDF Page 1 */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-surface-900 tracking-tight">
          Open roles at Suffescom
        </h1>
        <p className="text-base text-surface-500 font-normal">
          Find a role and apply in a few minutes. No account needed.
        </p>
      </div>

      {/* 4 Filter Inputs matching PDF Page 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <div>
          <label className="block text-xs font-normal text-surface-900 mb-1.5">Search roles</label>
          <Input
            placeholder="Senior Node.js developer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-normal text-surface-900 mb-1.5">Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
          >
            <option>All departments</option>
            <option>Engineering</option>
            <option>Design</option>
            <option>Marketing</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-normal text-surface-900 mb-1.5">Location</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
          >
            <option>All locations</option>
            <option>Remote</option>
            <option>Hybrid</option>
            <option>On site</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-normal text-surface-900 mb-1.5">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
          >
            <option>All types</option>
            <option>Full-time</option>
            <option>Contract</option>
          </select>
        </div>
      </div>

      {/* Count label */}
      <div className="text-xs font-normal text-surface-500 pt-2">{filtered.length} open roles</div>

      {/* 2-Column Grid matching PDF Page 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((job) => (
          <Card
            key={job.id}
            className="p-6 border border-border rounded-xl bg-white flex flex-col justify-between space-y-4 hover:border-surface-300 transition-colors"
          >
            <div className="space-y-2">
              <div>
                <span className="inline-block bg-surface-100 text-surface-500 px-2.5 py-1 text-xs rounded-md font-normal">
                  {job.category}
                </span>
              </div>
              <h2 className="text-lg font-bold text-surface-900 leading-tight">{job.title}</h2>
              <p className="text-sm text-surface-500 font-normal">
                {job.location} · {job.type} · {job.experience}
              </p>
              <p className="text-sm text-surface-700 pt-1 leading-relaxed">{job.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-surface-400">{job.posted}</span>
              <Link href={ROUTES.JOB_APPLY(job.slug)}>
                <Button
                  variant="primary"
                  size="sm"
                  className="px-4 py-1.5 text-sm rounded-lg font-medium"
                >
                  View role
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
