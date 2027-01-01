import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { StoreProvider } from "@/store/provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NOVA | Premium E-Commerce",
  description: "Premium storefront for curated essentials and modern living.",
  metadataBase: new URL("https://example.com"),
  openGraph: {
    title: "NOVA | Premium E-Commerce",
    description: "Modern premium e-commerce experience built with Next.js.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@nova",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-white text-zinc-900 antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
