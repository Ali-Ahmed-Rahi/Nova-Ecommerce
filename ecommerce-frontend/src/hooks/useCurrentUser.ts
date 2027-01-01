"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useGetCurrentUserQuery } from "@/services/authApi";

/**
 * Returns the signed-in user (fetched from the httpOnly-cookie protected
 * `/auth/me` endpoint) plus loading/error state. Redirects guests to `/login`.
 */
export function useCurrentUser() {
  const router = useRouter();
  const query = useGetCurrentUserQuery();

  // Redirect guests, but never bounce while a re-fetch is in flight
  // (e.g. right after signing in, when login invalidates the cached /auth/me).
  useEffect(() => {
    if (query.isError && query.isFetching) return;
    if (query.isError) {
      router.replace("/login");
    }
  }, [query.isError, query.isFetching, query.fulfilledTimeStamp, router]);

  return {
    user: query.data?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
