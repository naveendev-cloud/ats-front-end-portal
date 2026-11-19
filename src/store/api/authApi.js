import { setCredentials } from "../slices/authSlice";
import { apiSlice } from "./apiSlice";

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: "/api/auth/sign-in/email",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const token = data?.token || data?.session?.token;
          const user = data?.user;
          if (token && user) {
            dispatch(setCredentials({ token, user }));
          }
        } catch {
          // Handled by component error boundary/feedback
        }
      },
      invalidatesTags: ["Auth"],
    }),
    getMe: builder.query({
      query: () => "/api/v1/users/me",
      providesTags: ["Auth"],
    }),
    signOut: builder.mutation({
      query: () => ({
        url: "/api/auth/sign-out",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const { useLoginMutation, useGetMeQuery, useSignOutMutation } = authApi;
