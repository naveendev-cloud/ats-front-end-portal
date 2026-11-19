import { apiSlice } from "./apiSlice";

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: () => "/api/v1/users",
      transformResponse: (response) => response?.data || [],
      providesTags: ["Users"],
    }),
    getRoles: builder.query({
      query: () => "/api/v1/users/roles",
      transformResponse: (response) => response?.data || [],
      providesTags: ["Users"],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role, status }) => ({
        url: `/api/v1/users/${id}/role`,
        method: "PATCH",
        body: { role, status },
      }),
      invalidatesTags: ["Users"],
    }),
    updateUserStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/api/v1/users/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Users"],
    }),
    approveUser: builder.mutation({
      query: (id) => ({
        url: `/api/v1/users/${id}/approve`,
        method: "POST",
      }),
      invalidatesTags: ["Users"],
    }),
    rejectUser: builder.mutation({
      query: (id) => ({
        url: `/api/v1/users/${id}/reject`,
        method: "POST",
      }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetRolesQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
  useApproveUserMutation,
  useRejectUserMutation,
} = usersApi;
