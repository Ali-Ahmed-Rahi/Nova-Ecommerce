"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Package, ShoppingBag, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetCategoriesQuery } from "@/services/categoryApi";
import { useGetOrdersQuery } from "@/services/orderApi";
import { useGetProductsQuery } from "@/services/productApi";
import type { OrderStatus } from "@/types";

const statusVariant = (status: OrderStatus) => {
  if (status === "Delivered") return "success" as const;
  if (status === "Pending" || status === "Paid") return "warning" as const;
  return "secondary" as const;
};

const formatMoney = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminDashboardPage() {
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isError: productsError,
  } = useGetProductsQuery({ limit: 100 });
  const {
    data: ordersResponse,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useGetOrdersQuery();
  const { data: categoriesResponse, isLoading: categoriesLoading } =
    useGetCategoriesQuery();

  const products = productsResponse?.data ?? [];
  const orders = ordersResponse?.data ?? [];
  const categories = categoriesResponse?.data ?? [];

  const revenue = orders
    .filter(
      (order) => order.status !== "Cancelled" && order.status !== "Refunded",
    )
    .reduce((total, order) => total + order.total, 0);
  const pendingOrders = orders.filter(
    (order) => order.status === "Pending",
  ).length;
  const lowStock = products.filter((product) => product.stock <= 5).length;

  const stats = [
    {
      label: "Revenue",
      value: ordersLoading ? "—" : formatMoney(revenue),
      hint: `${orders.length} orders total`,
      icon: ShoppingBag,
    },
    {
      label: "Orders",
      value: ordersLoading ? "—" : String(orders.length),
      hint: `${pendingOrders} pending`,
      icon: Clock,
    },
    {
      label: "Products",
      value: productsLoading ? "—" : String(products.length),
      hint: `${lowStock} low stock`,
      icon: Package,
    },
    {
      label: "Categories",
      value: categoriesLoading ? "—" : String(categories.length),
      hint: "live in catalog",
      icon: Users,
    },
  ];

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            Console
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">
            Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            A live pulse of your storefront.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/admin/products">Manage products</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/orders">View orders</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-zinc-200 bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-semibold text-zinc-950">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{stat.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="border-zinc-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Recent orders</CardTitle>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-950"
            >
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {ordersError ? (
              <p role="alert" className="text-sm text-red-600">
                Could not load orders.
              </p>
            ) : null}
            {!ordersLoading && !ordersError && recentOrders.length === 0 ? (
              <p className="text-sm text-zinc-500">No orders yet.</p>
            ) : null}
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4"
              >
                <div>
                  <p className="font-medium text-zinc-950">
                    Order {order.orderNumber}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {order.createdAt} · {order.items.length} item
                    {order.items.length === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-zinc-950">
                    {formatMoney(order.total)}
                  </p>
                  <Badge variant={statusVariant(order.status)}>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="h-fit border-zinc-200 bg-white">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                label: "Add a product",
                href: "/admin/products",
                hint: "Create a new catalog item",
              },
              {
                label: "Update a product",
                href: "/admin/products",
                hint: "Edit price or stock",
              },
              {
                label: "Review orders",
                href: "/admin/orders",
                hint: "Track fulfilment",
              },
              {
                label: "Organise categories",
                href: "/admin/categories",
                hint: "Add or rename collections",
              },
              {
                label: "Customer roster",
                href: "/admin/users",
                hint: "See who shops with you",
              },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4 transition-colors hover:bg-zinc-50"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-950">
                    {action.label}
                  </p>
                  <p className="text-xs text-zinc-500">{action.hint}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {productsError ? (
        <p role="alert" className="text-sm text-red-600">
          Could not load products from the backend.
        </p>
      ) : null}
    </>
  );
}
