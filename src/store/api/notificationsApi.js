import { apiSlice } from "./apiSlice";

export const notificationsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEmailTemplates: builder.query({
      query: () => "/api/v1/email-templates",
      transformResponse: (response) => response.data,
      providesTags: ["EmailTemplates"],
    }),

    updateEmailTemplate: builder.mutation({
      query: ({ key, ...body }) => ({
        url: `/api/v1/email-templates/${key}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["EmailTemplates"],
    }),

    getEmailLogs: builder.query({
      query: (limit = 50) => `/api/v1/email-templates/logs?limit=${limit}`,
      transformResponse: (response) => response.data,
      providesTags: ["EmailTemplates"],
    }),
  }),
});

export const {
  useGetEmailTemplatesQuery,
  useUpdateEmailTemplateMutation,
  useGetEmailLogsQuery,
} = notificationsApi;

