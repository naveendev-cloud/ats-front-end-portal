import { apiSlice } from "./apiSlice";

export const requisitionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: () => "/api/v1/requisitions/departments",
      transformResponse: (response) => response.data,
      providesTags: ["Departments"],
    }),

    createDepartment: builder.mutation({
      query: (body) => ({
        url: "/api/v1/requisitions/departments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Departments"],
    }),

    updateDepartment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/requisitions/departments/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Departments", "Requisitions"],
    }),

    deleteDepartment: builder.mutation({
      query: (id) => ({
        url: `/api/v1/requisitions/departments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Departments"],
    }),

    getRequisitions: builder.query({
      query: (params) => ({
        url: "/api/v1/requisitions",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Requisitions"],
    }),

    getRequisitionById: builder.query({
      query: (id) => `/api/v1/requisitions/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Requisitions", id }],
    }),

    createRequisition: builder.mutation({
      query: (body) => ({
        url: "/api/v1/requisitions",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Requisitions", "Departments"],
    }),

    approveRequisition: builder.mutation({
      query: ({ id, action = "approve", reason }) => ({
        url: `/api/v1/requisitions/${id}/approve`,
        method: "PATCH",
        body: { action, reason },
      }),
      invalidatesTags: ["Requisitions"],
    }),

    rejectRequisition: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/v1/requisitions/${id}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["Requisitions"],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetRequisitionsQuery,
  useGetRequisitionByIdQuery,
  useCreateRequisitionMutation,
  useApproveRequisitionMutation,
  useRejectRequisitionMutation,
} = requisitionsApi;

