import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: rawBaseUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["Products", "Categories", "Cart", "Wishlist", "Orders", "Reviews", "Admin", "CurrentUser"],
  endpoints: () => ({}),
});

// During dev HMR a service module can be re-evaluated against an already
// populated `api`; allow re-injection so endpoints stay up to date and
// devtools does not warn about duplicate endpoints.
const inject = baseApi.injectEndpoints.bind(baseApi);
export const api = Object.assign(baseApi, {
  injectEndpoints: (options: Parameters<typeof inject>[0]) =>
    inject({ ...options, overrideExisting: true }),
});
