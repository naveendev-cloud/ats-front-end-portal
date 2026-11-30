import { apiSlice } from "./apiSlice";

export const reportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardSummary: builder.query({
      query: () => "/api/v1/reports/dashboard",
      transformResponse: (response) => response.data,
      providesTags: ["Jobs", "Requisitions", "Candidates", "Applications", "Interviews", "Offers"],
    }),

    getFunnelReport: builder.query({
      query: (params) => ({
        url: "/api/v1/reports/funnel",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Applications"],
    }),

    getSourcesReport: builder.query({
      query: (params) => ({
        url: "/api/v1/reports/sources",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Applications"],
    }),
  }),
});

export const {
  useGetDashboardSummaryQuery,
  useGetFunnelReportQuery,
  useGetSourcesReportQuery,
} = reportsApi;

