"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetOrdersQuery } from "@/services/orderApi";
import type { OrderStatus } from "@/types";

const statusVariant = (status: OrderStatus) => {
  if (status === "Delivered") return "success" as const;
  if (status === "Pending" || status === "Paid") return "warning" as const;
  return "secondary" as const;
};

const formatMoney = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminOrdersPage() {
  const { data, isLoading, isError } = useGetOrdersQuery();
  const orders = data?.data ?? [];
  const revenue = orders
    .filter(
      (order) => order.status !== "Cancelled" && order.status !== "Refunded",
    )
    .reduce((total, order) => total + order.total, 0);

  return (
    <>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
          Operations
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Orders</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {orders.length} order{orders.length === 1 ? "" : "s"} ·{" "}
          {formatMoney(revenue)} revenue
        </p>
      </div>

      <Card className="border-zinc-200 bg-white">
        <CardHeader>
          <CardTitle>All orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-zinc-500">Loading orders...</p>
          ) : null}
          {isError ? (
            <p role="alert" className="text-sm text-red-600">
              Could not load orders. Please sign in and try again.
            </p>
          ) : null}
          {!isLoading && !isError && orders.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No orders have been placed yet.
            </p>
          ) : null}

          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-zinc-950">
                  Order {order.orderNumber}
                </p>
                <p className="text-sm text-zinc-500">
                  {order.createdAt} · {order.items.length} item
                  {order.items.length === 1 ? "" : "s"} · {order.paymentStatus}
                </p>
              </div>
              <div className="flex items-center gap-3 sm:text-right">
                <Badge variant={statusVariant(order.status)}>
                  {order.status}
                </Badge>
                <p className="font-medium text-zinc-950">
                  {formatMoney(order.total)}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
