import type { Metadata } from "next";
import { AdminManagerDetails } from "@/components/dashboard/admin-managers";

export const metadata: Metadata = {
  title: "Manager details | Admin",
  description: "Review a catering manager account, packages, and bookings.",
};

export default async function AdminManagerDetailsPage({ params }: { params: Promise<{ managerId: string }> }) {
  const { managerId } = await params;
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Manager details</h1>
      <AdminManagerDetails managerId={managerId} />
    </>
  );
}
