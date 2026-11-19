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
    signInSocial: builder.mutation({
      query: ({ provider = "google", callbackURL }) => ({
        url: "/api/auth/sign-in/social",
        method: "POST",
        body: { provider, callbackURL },
      }),
    }),
    getSession: builder.query({
      query: () => "/api/auth/get-session",
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.session && data?.user) {
            dispatch(setCredentials({ token: data.session.token, user: data.user }));
          }
        } catch {
          // No active session
        }
      },
      providesTags: ["Auth"],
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

export const {
  useLoginMutation,
  useSignInSocialMutation,
  useGetSessionQuery,
  useGetMeQuery,
  useSignOutMutation,
} = authApi;
