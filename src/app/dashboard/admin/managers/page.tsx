import type { Metadata } from "next";
import { AdminManagers } from "@/components/dashboard/admin-managers";

export const metadata: Metadata = {
  title: "Catering managers | Admin",
  description: "Review and manage CaterPro catering manager accounts.",
};

export default function AdminManagersPage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Catering managers</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Review authorized managers, their packages and bookings, and account access.</p>
      <AdminManagers />
    </>
  );
}
