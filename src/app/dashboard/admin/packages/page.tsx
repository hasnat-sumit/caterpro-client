import type { Metadata } from "next";
import { AdminPackages } from "@/components/dashboard/admin-platform-activity";

export const metadata: Metadata = { title: "All packages | Admin", description: "Review and moderate CaterPro packages." };

export default function AdminPackagesPage() {
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">All packages</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Review package content, update key information, and manage customer visibility across all managers.</p>
    <AdminPackages />
  </>;
}
