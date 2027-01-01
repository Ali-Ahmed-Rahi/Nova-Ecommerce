"use client";

import { useCallback } from "react";

import { useAppDispatch } from "@/store/hooks";
import { api } from "@/services/api";
import { useLogoutMutation } from "@/services/authApi";

/**
 * Single sign-out path used by the header, the customer dashboard and the
 * admin console.
 *
 * Signing out must leave no trace of the previous session in the client:
 *  1. The logout request invalidates the httpOnly cookie on the server.
 *  2. The ENTIRE RTK Query cache is dropped, so the next page can never render
 *     the previous user's cached `/auth/me`, orders, cart or products.
 *  3. We do a full document navigation to `/login` instead of a client-side
 *     `router.replace`. A hard navigation tears down every mounted query and
 *     component, so no in-flight refetch can flash stale data, no skeleton of
 *     the old page is left behind, and the login screen starts from a clean
 *     store.
 */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const [logoutRequest, { isLoading }] = useLogoutMutation();

  const signOut = useCallback(async () => {
    try {
      await logoutRequest().unwrap();
    } catch {
      // Clear the local session even if the request fails.
    } finally {
      dispatch(api.util.resetApiState());
      window.location.replace("/login");
    }
  }, [dispatch, logoutRequest]);

  return { signOut, isSigningOut: isLoading };
}
