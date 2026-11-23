import { apiSlice } from "./apiSlice";

export const interviewsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 1. Get all scheduled interviews
    getInterviews: builder.query({
      query: (params) => ({
        url: "/api/v1/interviews",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Interviews"],
    }),

    // 2. Get single interview by ID
    getInterviewById: builder.query({
      query: (id) => `/api/v1/interviews/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Interviews", id }],
    }),

    // 3. Get interviews for a specific application
    getInterviewsByApplication: builder.query({
      query: (applicationId) => `/api/v1/interviews/application/${applicationId}`,
      transformResponse: (response) => response.data,
      providesTags: ["Interviews"],
    }),

    // 4. Get active staff users for panelist selection dropdown
    getAvailablePanelists: builder.query({
      query: () => "/api/v1/interviews/panelists",
      transformResponse: (response) => response.data,
    }),

    // 5. Schedule new interview
    scheduleInterview: builder.mutation({
      query: (body) => ({
        url: "/api/v1/interviews",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Interviews", "Candidates", "Applications"],
    }),

    // 6. Reschedule interview
    rescheduleInterview: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/interviews/${id}/reschedule`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Interviews", "Candidates"],
    }),

    // 7. Cancel interview
    cancelInterview: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/v1/interviews/${id}/cancel`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["Interviews", "Candidates"],
    }),

    // 8. Submit Scorecard evaluation
    submitFeedback: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/interviews/${id}/feedback`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Interviews", "Candidates"],
    }),

    // 9. Get all scorecards for an application
    getApplicationFeedback: builder.query({
      query: (applicationId) => `/api/v1/interviews/application/${applicationId}/feedback`,
      transformResponse: (response) => response.data,
      providesTags: ["Interviews"],
    }),

    // 10. Google Calendar Status & Connect
    getGoogleCalendarStatus: builder.query({
      query: () => "/api/v1/interviews/google/status",
      transformResponse: (response) => response.data,
      providesTags: ["Interviews"],
    }),

    getGoogleCalendarAuthUrl: builder.query({
      query: () => "/api/v1/interviews/google/auth-url",
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetInterviewsQuery,
  useGetInterviewByIdQuery,
  useGetInterviewsByApplicationQuery,
  useGetAvailablePanelistsQuery,
  useScheduleInterviewMutation,
  useRescheduleInterviewMutation,
  useCancelInterviewMutation,
  useSubmitFeedbackMutation,
  useGetApplicationFeedbackQuery,
  useGetGoogleCalendarStatusQuery,
  useGetGoogleCalendarAuthUrlQuery,
} = interviewsApi;
