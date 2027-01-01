import { AdminShell } from "@/components/admin/admin-shell";

// The admin console is a client-gated workspace: every page waits on the
// signed-in session (/auth/me) before rendering, so it isn't an instant
// navigation target. Opt out of the instant-navigation validation entirely.
export const instant = { unstable_disableDevValidation: true }; 

export const metadata = {
  title: "Admin Console | NOVA",
  description: "Manage products, orders, categories and customers.",
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AdminShell>{children}</AdminShell>;
}
