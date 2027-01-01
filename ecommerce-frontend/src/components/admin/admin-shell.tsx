"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSignOut } from "@/hooks/useSignOut";
import type { UserRole } from "@/services/authApi";
import { cn } from "@/lib/utils";

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  CUSTOMER: "Customer",
};

const navItems = [
  { label: "Overview", href: "/admin", icon: "grid" },
  { label: "Products", href: "/admin/products", icon: "box" },
  { label: "Orders", href: "/admin/orders", icon: "receipt" },
  { label: "Categories", href: "/admin/categories", icon: "layers" },
  { label: "Customers", href: "/admin/users", icon: "users" },
] as const;

function NavIcon({ name }: { name: string }) {
  const common = "h-4 w-4 shrink-0";
  if (name === "grid") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={common} aria-hidden>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (name === "box") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={common} aria-hidden>
        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
        <path d="m3 8 9 5 9-5M12 13v8" />
      </svg>
    );
  }
  if (name === "receipt") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={common} aria-hidden>
        <path d="M4 2h16v20l-3-2-3 2-3-2-3 2-4-2V2Z" />
        <path d="M8 7h8M8 11h8M8 15h5" />
      </svg>
    );
  }
  if (name === "layers") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={common} aria-hidden>
        <path d="m12 2 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={common} aria-hidden>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function OfficeSkeleton() {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="hidden w-60 shrink-0 border-r border-zinc-200 bg-zinc-50 p-4 lg:block">
        <Skeleton className="h-8 w-32" />
        <div className="mt-6 space-y-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-10 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Dedicated admin console frame. Guards the whole /admin/* tree so only
 * ADMIN/MANAGER accounts can enter (customers are sent to /dashboard).
 *
 * This renders as its own full-screen app — the storefront header and footer
 * are not mounted here (see the admin route group layout), so signing out
 * never leaves the previous admin's name visible in the storefront chrome.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useCurrentUser();
  const { signOut, isSigningOut } = useSignOut();

  const isStaff = user?.role === "ADMIN" || user?.role === "MANAGER";

  useEffect(() => {
    if (isLoading || !user) return;
    if (!isStaff) router.replace("/dashboard");
  }, [isLoading, isStaff, router, user]);

  if (isLoading || !user || !isStaff) {
    return <OfficeSkeleton />;
  }

  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A";

  return (
    <div className="flex min-h-screen bg-white">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 lg:flex">
        <div className="flex items-center gap-2 px-5 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-sm font-semibold text-white">
            N
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-950">NOVA</p>
            <p className="text-xs text-zinc-500">Admin console</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950",
                )}
              >
                <NavIcon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-zinc-200 p-3">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-950">
                {user.name}
              </p>
              <Badge
                variant={user.role === "ADMIN" ? "default" : "warning"}
                className="mt-1"
              >
                {roleLabels[user.role]}
              </Badge>
            </div>
          </div>
          <Link
            href="/"
            className="mb-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to store
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={isSigningOut}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 overflow-x-auto border-b border-zinc-200 bg-white px-4 py-2 lg:hidden">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium",
                  active ? "bg-zinc-950 text-white" : "bg-zinc-100 text-zinc-600",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto bg-zinc-50/60 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
