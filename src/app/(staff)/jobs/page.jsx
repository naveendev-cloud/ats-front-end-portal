"use client";

import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import AddCandidateModal from "@/features/jobs/components/AddCandidateModal";
import AddJobModal from "@/features/jobs/components/AddJobModal";
import JobPipelineBoard from "@/features/jobs/components/JobPipelineBoard";
import JobsDirectory from "@/features/jobs/components/JobsDirectory";
import { DEFAULT_JOBS, DEFAULT_PIPELINE } from "@/features/jobs/data/jobsMockData";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function JobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedJobId = searchParams.get("jobId");

  // State management
  const [jobs, setJobs] = useState(DEFAULT_JOBS);
  const [pipeline, setPipeline] = useState(DEFAULT_PIPELINE);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal visibility states
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [isAddCandidateOpen, setIsAddCandidateOpen] = useState(false);

  // Active Job for Pipeline View
  const activeJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  // Navigation handlers
  const handleSelectJob = (jobId) => {
    router.push(`/jobs?jobId=${jobId}`);
  };

  const handleBackToJobs = () => {
    router.push("/jobs");
  };

  // Add new job
  const handleAddJob = (newJob) => {
    setJobs([newJob, ...jobs]);
    router.push(`/jobs?jobId=${newJob.id}`);
  };

  // Add new candidate to current pipeline
  const handleAddCandidate = (candidateData) => {
    setPipeline((prev) =>
      prev.map((col) => {
        if (col.id === "applied") {
          return {
            ...col,
            count: col.count + 1,
            cards: [
              {
                id: candidateData.id,
                name: candidateData.name,
                meta: `${candidateData.experience || "0 yrs"} · ${candidateData.source}`,
                stageTime: "Just now",
                stageTimeWarning: false,
              },
              ...col.cards,
            ],
          };
        }
        return col;
      }),
    );

    // Increment active candidates count on job
    if (activeJob) {
      setJobs((prevJobs) =>
        prevJobs.map((j) =>
          j.id === activeJob.id ? { ...j, activeCandidates: (j.activeCandidates || 0) + 1 } : j,
        ),
      );
    }
  };

  return (
    <>
      {!selectedJobId ? (
        <JobsDirectory
          jobs={jobs}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          departmentFilter={departmentFilter}
          onDepartmentChange={setDepartmentFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onSelectJob={handleSelectJob}
          onOpenAddJob={() => setIsAddJobOpen(true)}
        />
      ) : (
        <JobPipelineBoard
          activeJob={activeJob}
          pipeline={pipeline}
          onBack={handleBackToJobs}
          onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
        />
      )}

      {/* Add Job Modal (Enterprise Options) */}
      <AddJobModal
        isOpen={isAddJobOpen}
        onClose={() => setIsAddJobOpen(false)}
        onAddJob={handleAddJob}
      />

      {/* Add Candidate Modal */}
      <AddCandidateModal
        isOpen={isAddCandidateOpen}
        onClose={() => setIsAddCandidateOpen(false)}
        activeJob={activeJob}
        onAddCandidate={handleAddCandidate}
      />
    </>
  );
}

export default function JobsPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER, ROLES.INTERVIEWER]}>
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
          </div>
        }
      >
        <JobsContent />
      </Suspense>
    </ProtectedRoute>
  );
}
