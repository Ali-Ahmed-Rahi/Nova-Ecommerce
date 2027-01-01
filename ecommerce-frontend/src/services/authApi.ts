import { api } from "@/services/api";
import type { ApiResponse } from "@/types";

type AuthCredentials = {
  email: string;
  password: string;
};

export type UserRole = "CUSTOMER" | "MANAGER" | "ADMIN";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
};

export type RecentOrder = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  itemCount: number;
};

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  stats: {
    orders: number;
    addresses: number;
    wishlistItems: number;
    pendingOrders: number;
  };
  recentOrders: RecentOrder[];
};

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<ApiResponse<{ user: AuthUser }>, AuthCredentials>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      // The cookie session is now valid: drop any cached (failed) /auth/me
      // result so the dashboard guard re-fetches instead of bouncing to /login.
      invalidatesTags: ["CurrentUser"],
    }),
    register: build.mutation<ApiResponse<AuthUser>, { name: string; email: string; password: string }>({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
    }),
    forgotPassword: build.mutation<ApiResponse<{ message: string }>, { email: string }>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),
    logout: build.mutation<ApiResponse<null>, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["CurrentUser"],
    }),
    getCurrentUser: build.query<ApiResponse<CurrentUser>, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
      providesTags: ["CurrentUser"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
} = authApi;
