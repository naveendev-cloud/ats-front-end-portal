import { apiSlice } from "./apiSlice";

export const jobsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 1. Jobs Listing & Stats
    getJobs: builder.query({
      query: (params) => ({
        url: "/api/v1/jobs",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Jobs"],
    }),

    // 2. Job Details by ID
    getJobById: builder.query({
      query: (id) => `/api/v1/jobs/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Jobs", id }],
    }),

    // 3. Create Job Requisition
    createJob: builder.mutation({
      query: (body) => ({
        url: "/api/v1/jobs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Jobs"],
    }),

    // 4. Update Job Status
    updateJobStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/api/v1/jobs/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Jobs"],
    }),

    // 4b. Update Job Details & Screening Questions
    updateJob: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/jobs/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Jobs",
        { type: "Jobs", id },
        { type: "Jobs", id: `pipeline-${id}` },
      ],
    }),

    // 4c. Archive Job with Reason
    archiveJob: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/v1/jobs/${id}/archive`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Jobs",
        { type: "Jobs", id },
        { type: "Jobs", id: `pipeline-${id}` },
      ],
    }),

    // 5. Job Pipeline Kanban Board
    getJobPipeline: builder.query({
      query: (id) => `/api/v1/jobs/${id}/pipeline`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [
        { type: "Jobs", id: `pipeline-${id}` },
        "Applications",
      ],
    }),

    // 6. Quick Add Candidate to Job Applied Stage
    addCandidate: builder.mutation({
      query: ({ jobId, ...body }) => ({
        url: `/api/v1/jobs/${jobId}/candidates`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Jobs", "Applications", "Candidates"],
    }),

    // 7. Move Application Stage
    moveApplicationStage: builder.mutation({
      query: ({ applicationId, toStageId, notes }) => ({
        url: `/api/v1/applications/${applicationId}/stage`,
        method: "PATCH",
        body: { toStageId, notes },
      }),
      invalidatesTags: ["Jobs", "Applications", "Candidates"],
    }),

    // 8. Reject Application
    rejectApplication: builder.mutation({
      query: ({ applicationId, reason, notes }) => ({
        url: `/api/v1/applications/${applicationId}/reject`,
        method: "PATCH",
        body: { reason, notes },
      }),
      invalidatesTags: ["Jobs", "Applications", "Candidates"],
    }),

    // 9. Add Note to Application
    addApplicationNote: builder.mutation({
      query: ({ applicationId, noteText, isPrivate }) => ({
        url: `/api/v1/applications/${applicationId}/notes`,
        method: "POST",
        body: { noteText, isPrivate },
      }),
      invalidatesTags: ["Applications", "Candidates"],
    }),

    // 10. Get Candidate Profile by ID
    getCandidateById: builder.query({
      query: (id) => `/api/v1/candidates/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Candidates", id }],
    }),

    // 11. Get Candidates Directory
    getCandidates: builder.query({
      query: (params) => ({
        url: "/api/v1/candidates",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Candidates"],
    }),

    // 11b. Delete Candidate (Admin / HR)
    deleteCandidate: builder.mutation({
      query: (id) => ({
        url: `/api/v1/candidates/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Candidates", "Applications", "Jobs", "Interviews", "Offers"],
    }),

    // 12. Public Careers: Get Published Jobs
    getPublicJobs: builder.query({
      query: (params) => ({
        url: "/api/v1/jobs/public",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["PublicJobs"],
    }),

    // 13. Public Careers: Get Single Job Details by Slug / ID
    getPublicJobBySlug: builder.query({
      query: (slug) => `/api/v1/jobs/public/${slug}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, slug) => [{ type: "PublicJobs", id: slug }],
    }),

    // 14. Public Careers: Submit Candidate Application
    applyPublicJob: builder.mutation({
      query: ({ idempotencyKey, ...body }) => ({
        url: "/api/v1/jobs/public/apply",
        method: "POST",
        headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
        body,
      }),
      invalidatesTags: ["Jobs", "Applications", "Candidates", "PublicJobs"],
    }),

    // 15. Public Careers: Upload Resume to S3 Storage
    uploadResume: builder.mutation({
      query: (formData) => ({
        url: "/api/v1/jobs/public/upload-resume",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobByIdQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useArchiveJobMutation,
  useUpdateJobStatusMutation,
  useGetJobPipelineQuery,
  useAddCandidateMutation,
  useMoveApplicationStageMutation,
  useRejectApplicationMutation,
  useAddApplicationNoteMutation,
  useGetCandidateByIdQuery,
  useGetCandidatesQuery,
  useDeleteCandidateMutation,
  useGetPublicJobsQuery,
  useGetPublicJobBySlugQuery,
  useApplyPublicJobMutation,
  useUploadResumeMutation,
} = jobsApi;
