"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";

const roleLabels: Record<string, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  CUSTOMER: "Customer",
};

export default function AdminUsersPage() {
  const { user } = useCurrentUser();

  if (!user) return null;

  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  return (
    <>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
          People
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Customers</h1>
        <p className="mt-1 text-sm text-zinc-500">
          The signed-in staff account. A full customer directory is coming next.
        </p>
      </div>

      <Card className="border-zinc-200 bg-white">
        <CardHeader>
          <CardTitle>Staff account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white">
                {initials}
              </div>
              <div>
                <p className="font-medium text-zinc-950">{user.name}</p>
                <p className="text-sm text-zinc-500">{user.email}</p>
              </div>
            </div>
            <Badge variant={user.role === "ADMIN" ? "default" : "warning"}>
              {roleLabels[user.role] ?? user.role}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
