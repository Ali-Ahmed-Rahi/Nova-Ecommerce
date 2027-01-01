"use client";

import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSignOut } from "@/hooks/useSignOut";
import type { UserRole } from "@/services/authApi";

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  CUSTOMER: "Customer",
};

const roleBadgeVariant = (role: UserRole) =>
  role === "ADMIN" ? "default" : role === "MANAGER" ? "warning" : "secondary";

const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

// Deterministic (UTC, fixed locale) so server and client render the same text.
const formatDate = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : "—";

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-28 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/**
 * Shared, auth-aware dashboard frame. Verifies the session through `/auth/me`,
 * redirects guests to `/login`, and renders the signed-in user's real name,
 * role and account details (only data the backend already returned to them).
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useCurrentUser();
  const { signOut, isSigningOut: isLoggingOut } = useSignOut();

  if (isLoading || !user) {
    return <DashboardSkeleton />;
  }

  const handleLogout = () => void signOut();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-500">
            {user.role === "CUSTOMER" ? "Your account" : "Workspace"}
            <Badge variant={roleBadgeVariant(user.role)}>
              {roleLabels[user.role]}
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">
            Hello, {user.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          {(user.role === "ADMIN" || user.role === "MANAGER") && (
            <Button variant="outline" asChild>
              <Link href="/admin">Admin panel</Link>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut className="h-4 w-4" />
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">{children}</div>
        <Card className="h-fit border-zinc-200 bg-white">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Shown for the signed-in account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-lg font-semibold text-white">
                {initialsOf(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-zinc-950">
                  {user.name}
                </p>
                <p className="truncate text-sm text-zinc-500">{user.email}</p>
              </div>
            </div>
            <dl className="space-y-3 rounded-2xl border border-zinc-200 p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Role</dt>
                <dd className="font-medium text-zinc-900">
                  {roleLabels[user.role]}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Phone</dt>
                <dd className="font-medium text-zinc-900">
                  {user.phone ?? "Not added"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Member since</dt>
                <dd className="font-medium text-zinc-900">
                  {formatDate(user.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Status</dt>
                <dd className="flex items-center gap-1 text-emerald-600">
                  <ShieldCheck className="h-4 w-4" />
                  {user.isVerified ? "Verified" : "Unverified"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
