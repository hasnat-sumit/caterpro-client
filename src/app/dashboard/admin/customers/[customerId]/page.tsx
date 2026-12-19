import type { Metadata } from "next";
import { AdminCustomerDetails } from "@/components/dashboard/admin-customers";

export const metadata: Metadata = {
  title: "Customer details | Admin",
  description: "Review a CaterPro customer profile and bookings.",
};

export default async function AdminCustomerDetailsPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Customer details</h1>
    <AdminCustomerDetails customerId={customerId} />
  </>;
}
