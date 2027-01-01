"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function DashboardPage() {
  const { user } = useCurrentUser();

  if (!user) return null;

  const isStaff = user.role === "ADMIN" || user.role === "MANAGER";

  const stats = [
    { label: "Orders", value: String(user.stats.orders) },
    { label: "Saved items", value: String(user.stats.wishlistItems) },
    { label: "Addresses", value: String(user.stats.addresses) },
    isStaff
      ? { label: "Pending orders", value: String(user.stats.pendingOrders) }
      : {
          label: "Role",
          value: user.role.charAt(0) + user.role.slice(1).toLowerCase(),
        },
  ];

  return (
    <DashboardShell>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <Card key={item.label} className="border-zinc-200 bg-white">
            <CardContent className="p-5">
              <p className="text-sm text-zinc-500">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-950">
                {item.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-zinc-200 bg-white">
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {user.recentOrders.length === 0 ? (
            <p className="text-sm text-zinc-500">No orders yet.</p>
          ) : (
            user.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4"
              >
                <div>
                  <p className="font-medium text-zinc-950">Order {order.id}</p>
                  <p className="text-sm text-zinc-500">
                    {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })} ·{" "}
                    {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-zinc-950">
                    ${order.total.toFixed(2)}
                  </p>
                  <p className="text-sm text-zinc-500">{order.status}</p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link href="/orders">View all orders</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/wishlist">Open wishlist</Link>
        </Button>
      </div>
    </DashboardShell>
  );
}
