"use client";

import { ROLES } from "@/constants/permissions.constant";
import { DEFAULT_JOB_ID } from "@/constants/pipeline.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import AddCandidateModal from "@/features/jobs/components/AddCandidateModal";
import AddJobModal from "@/features/jobs/components/AddJobModal";
import ArchiveJobModal from "@/features/jobs/components/ArchiveJobModal";
import JobPipelineBoard from "@/features/jobs/components/JobPipelineBoard";
import JobsDirectory from "@/features/jobs/components/JobsDirectory";
import {
  useAddCandidateMutation,
  useArchiveJobMutation,
  useCreateJobMutation,
  useGetJobByIdQuery,
  useGetJobPipelineQuery,
  useGetJobsQuery,
} from "@/store/api/jobsApi";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function JobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const jobIdParam = searchParams.get("jobId");
  const requisitionIdParam = searchParams.get("requisitionId") || "";

  // Default to showing DEFAULT_JOB_ID pipeline directly, unless user clicked Back to All Jobs
  const selectedJobId = jobIdParam || (view === "directory" ? null : DEFAULT_JOB_ID);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal visibility states
  const [isAddJobOpen, setIsAddJobOpen] = useState(Boolean(requisitionIdParam));
  const [isAddCandidateOpen, setIsAddCandidateOpen] = useState(false);
  const [jobToArchive, setJobToArchive] = useState(null);

  // RTK Query: Live Jobs from MySQL Database
  const { data: jobsData, isLoading: isJobsLoading } = useGetJobsQuery({
    search: searchQuery || undefined,
    status: statusFilter !== "All" ? statusFilter : undefined,
  });

  const jobs = jobsData?.jobs || [];

  // RTK Query: Live Pipeline for active job
  const { data: pipelineData, isLoading: isPipelineLoading } = useGetJobPipelineQuery(
    selectedJobId || DEFAULT_JOB_ID,
    {
      skip: !selectedJobId,
    },
  );

  const activeJob = pipelineData?.job || jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const pipeline = pipelineData?.pipeline || [];

  // RTK Query: Full Job Details & Screening Questions
  const { data: jobDetailsData, refetch: refetchJobDetails } = useGetJobByIdQuery(
    selectedJobId || DEFAULT_JOB_ID,
    {
      skip: !selectedJobId,
    },
  );

  const fullJob = jobDetailsData || activeJob;

  // RTK Mutations
  const [createJobMutation] = useCreateJobMutation();
  const [addCandidateMutation] = useAddCandidateMutation();
  const [archiveJobMutation, { isLoading: isArchiving }] = useArchiveJobMutation();

  // Navigation handlers
  const handleSelectJob = (jobId, tab = "pipeline") => {
    if (tab === "details") {
      router.push(`/jobs?jobId=${jobId}&tab=details`);
    } else {
      router.push(`/jobs?jobId=${jobId}`);
    }
  };

  const handleBackToJobs = () => {
    router.push("/jobs?view=directory");
  };

  // Add new job via live API
  const handleAddJob = async (newJobData) => {
    try {
      const res = await createJobMutation(newJobData).unwrap();
      if (res?.data?.id) {
        router.push(`/jobs?jobId=${res.data.id}`);
      }
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to create job requisition");
    }
  };

  // Quick add candidate via live API
  const handleAddCandidate = async (candidateData) => {
    if (!activeJob?.id) return;
    try {
      await addCandidateMutation({
        jobId: activeJob.id,
        ...candidateData,
      }).unwrap();
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to add candidate to pipeline");
    }
  };

  // Archive job with explicit reason via live API
  const handleArchiveJob = async ({ id, reason }) => {
    try {
      await archiveJobMutation({ id, reason }).unwrap();
      setJobToArchive(null);
      refetchJobDetails();
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to archive job");
    }
  };

  if (!selectedJobId && isJobsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
      </div>
    );
  }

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
          onOpenArchiveJob={(job) => setJobToArchive(job)}
        />
      ) : isPipelineLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        </div>
      ) : (
        <JobPipelineBoard
          activeJob={activeJob}
          fullJob={fullJob}
          initialTab={searchParams.get("tab") || "pipeline"}
          pipeline={pipeline}
          onBack={handleBackToJobs}
          onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
          onOpenArchiveJob={(job) => setJobToArchive(job)}
          onRefetchJob={refetchJobDetails}
        />
      )}

      {/* Add Job Modal (Enterprise Options) */}
      <AddJobModal
        isOpen={isAddJobOpen}
        onClose={() => setIsAddJobOpen(false)}
        onAddJob={handleAddJob}
        initialRequisitionId={requisitionIdParam}
      />

      {/* Add Candidate Modal */}
      <AddCandidateModal
        isOpen={isAddCandidateOpen}
        onClose={() => setIsAddCandidateOpen(false)}
        activeJob={activeJob}
        onAddCandidate={handleAddCandidate}
      />

      {/* Archive Job with Reason Modal */}
      <ArchiveJobModal
        isOpen={Boolean(jobToArchive)}
        onClose={() => setJobToArchive(null)}
        job={jobToArchive}
        onArchive={handleArchiveJob}
        isArchiving={isArchiving}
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
