"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Menu, Search, ShoppingBag, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignOut } from "@/hooks/useSignOut";
import { useGetCurrentUserQuery } from "@/services/authApi";

const navItems = [
  { label: "Shop", href: "/shop" },
  { label: "Categories", href: "/shop?category=audio" },
  { label: "New Arrivals", href: "/shop?sort=new" },
  { label: "Journal", href: "/dashboard" },
];

const roleLabel = (role: string) =>
  role.charAt(0) + role.slice(1).toLowerCase();

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  // Fetch the session only after mount: this keeps the header out of the
  // prerendered shell so the auth request (and any time-based state inside the
  // query library) never runs during SSR/prerender.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const { data } = useGetCurrentUserQuery(undefined, { skip: !mounted });
  const { signOut, isSigningOut: isLoggingOut } = useSignOut();
  const user = data?.data;

  const handleLogout = () => {
    setAccountOpen(false);
    void signOut();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 md:hidden"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link
            href="/"
            className="text-xl font-semibold tracking-[0.2em] text-zinc-900"
          >
            NOVA
          </Link>
        </div>

        <nav
          className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-4 border-b border-zinc-200 bg-white p-4 md:static md:flex md:flex-row md:border-0 md:bg-transparent md:p-0`}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-zinc-700 transition hover:text-zinc-950"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form
          action="/shop"
          method="get"
          className="hidden flex-1 items-center justify-center px-8 md:flex"
        >
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              name="search"
              placeholder="Search products"
              className="pl-11 pr-4"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Wishlist" asChild>
            <Link href="/wishlist">
              <Heart className="h-4 w-4" />
            </Link>
          </Button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                aria-label="Account"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
                className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
              >
                <User className="h-4 w-4" />
                <span className="hidden max-w-[8rem] truncate sm:inline">
                  {user.name}
                </span>
              </button>
              {accountOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg"
                >
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-medium text-zinc-950">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
                      {roleLabel(user.role)}
                    </p>
                  </div>
                  <Link
                    role="menuitem"
                    href="/dashboard"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
                  >
                    Dashboard
                  </Link>
                  {user.role === "ADMIN" || user.role === "MANAGER" ? (
                    <Link
                      role="menuitem"
                      href="/admin"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
                    >
                      Admin console
                    </Link>
                  ) : null}
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {isLoggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Button variant="ghost" size="icon" aria-label="Account" asChild>
              <Link href="/login">
                <User className="h-4 w-4" />
              </Link>
            </Button>
          )}

          <Button variant="default" size="icon" aria-label="Cart" asChild>
            <Link href="/cart">
              <ShoppingBag className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
