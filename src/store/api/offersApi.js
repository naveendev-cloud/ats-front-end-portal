import { apiSlice } from "./apiSlice";

export const offersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOffers: builder.query({
      query: (params) => ({
        url: "/api/v1/offers",
        params,
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Offers"],
    }),

    getOfferByApplication: builder.query({
      query: (applicationId) => `/api/v1/offers/application/${applicationId}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, applicationId) => [{ type: "Offers", id: applicationId }],
    }),

    createOffer: builder.mutation({
      query: (body) => ({
        url: "/api/v1/offers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Offers", "Applications", "Candidates"],
    }),

    updateOffer: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/offers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Offers", "Applications", "Candidates"],
    }),

    updateOfferStatus: builder.mutation({
      query: ({ id, status, notes }) => ({
        url: `/api/v1/offers/${id}/status`,
        method: "PATCH",
        body: { status, notes },
      }),
      invalidatesTags: ["Offers", "Applications", "Candidates"],
    }),
  }),
});

export const {
  useGetOffersQuery,
  useGetOfferByApplicationQuery,
  useCreateOfferMutation,
  useUpdateOfferMutation,
  useUpdateOfferStatusMutation,
} = offersApi;

