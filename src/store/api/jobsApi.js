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

    // 10. Get Candidate Profile by ID (optionally scoped to applicationId or jobId)
    getCandidateById: builder.query({
      query: (arg) => {
        if (typeof arg === "object" && arg !== null) {
          const { id, applicationId, jobId } = arg;
          return {
            url: `/api/v1/candidates/${id}`,
            params: {
              ...(applicationId ? { applicationId } : {}),
              ...(jobId ? { jobId } : {}),
            },
          };
        }
        return `/api/v1/candidates/${arg}`;
      },
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, arg) => {
        const id = typeof arg === "object" && arg !== null ? arg.id : arg;
        return [{ type: "Candidates", id }];
      },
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

    // 11c. Phase 2: Trigger Gemini AI Resume Parsing & Match Scoring
    scoreApplication: builder.mutation({
      query: (applicationId) => ({
        url: `/api/v1/ai/applications/${applicationId}/score`,
        method: "POST",
      }),
      invalidatesTags: ["Candidates", "Jobs", "Applications"],
    }),

    // 11d. Phase 2: Bulk AI Score all active applications for a job
    scoreJobApplications: builder.mutation({
      query: ({ jobId, includeScored = false }) => ({
        url: `/api/v1/ai/jobs/${jobId}/score-all`,
        method: "POST",
        body: { includeScored },
      }),
      invalidatesTags: ["Candidates", "Jobs", "Applications"],
    }),

    // 11e. Phase 2: Generate tailored AI interview questions
    generateInterviewQuestions: builder.mutation({
      query: ({ applicationId, round }) => ({
        url: `/api/v1/ai/applications/${applicationId}/interview-questions`,
        method: "POST",
        body: { round },
      }),
      transformResponse: (response) => response.data,
    }),

    // 11f. Phase 2: Generate AI Job Description draft
    generateJobDescription: builder.mutation({
      query: (body) => ({
        url: "/api/v1/ai/generate-jd",
        method: "POST",
        body,
      }),
      transformResponse: (response) => response.data,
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

    // 16. Candidate Sources (Public active list & Admin CRUD)
    getCandidateSources: builder.query({
      query: () => "/api/v1/sources",
      transformResponse: (response) => response.data || [],
      providesTags: ["CandidateSources"],
    }),
    getAllCandidateSources: builder.query({
      query: () => "/api/v1/sources/all",
      transformResponse: (response) => response.data || [],
      providesTags: ["CandidateSources"],
    }),
    createCandidateSource: builder.mutation({
      query: (body) => ({
        url: "/api/v1/sources",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CandidateSources"],
    }),
    updateCandidateSource: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/sources/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["CandidateSources"],
    }),
    deleteCandidateSource: builder.mutation({
      query: (id) => ({
        url: `/api/v1/sources/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CandidateSources"],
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
  useScoreApplicationMutation,
  useScoreJobApplicationsMutation,
  useGenerateInterviewQuestionsMutation,
  useGenerateJobDescriptionMutation,
  useGetPublicJobsQuery,
  useGetPublicJobBySlugQuery,
  useApplyPublicJobMutation,
  useUploadResumeMutation,
  useGetCandidateSourcesQuery,
  useGetAllCandidateSourcesQuery,
  useCreateCandidateSourceMutation,
  useUpdateCandidateSourceMutation,
  useDeleteCandidateSourceMutation,
} = jobsApi;
