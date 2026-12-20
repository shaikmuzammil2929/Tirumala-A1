import type { Metadata } from "next";
import React, { Suspense } from "react";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Tirumala A1 Wedding Planner | Sacred & Royal Wedding Services",
  description:
    "Explore wedding decorations, temple mandaps, packages, catering, transport, accommodation, and book online with Tirumala A1 Wedding Planner.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <AppProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#fcf6ee]">{children}</div>}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
