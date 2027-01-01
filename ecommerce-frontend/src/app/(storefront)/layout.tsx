import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

/**
 * Storefront chrome: the public shop pages (and the customer account) share
 * this header/footer frame. The admin console lives in the sibling (admin)
 * route group and deliberately does NOT get this chrome.
 */
export default function StorefrontLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
