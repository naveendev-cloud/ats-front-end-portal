import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout } from "../slices/authSlice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: "/",
  prepareHeaders: (headers, { getState }) => {
    const stateToken = getState()?.auth?.token;
    const token =
      stateToken || (typeof window !== "undefined" ? localStorage.getItem("ats_auth_token") : null);

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    api.dispatch(logout());
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Jobs",
    "Requisitions",
    "Departments",
    "Candidates",
    "Users",
    "Auth",
    "Applications",
    "Interviews",
    "Offers",
    "CandidateSources",
    "EmailTemplates",
    "PublicJobs",
  ],
  endpoints: () => ({}),
});
