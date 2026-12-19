import type { Metadata } from "next";
import { AdminCustomers } from "@/components/dashboard/admin-customers";

export const metadata: Metadata = {
  title: "Customers | Admin",
  description: "Search CaterPro customers and authorize new catering managers.",
};

export default function AdminCustomersPage() {
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Customers</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Review customer accounts and promote eligible customers to administrator or catering manager roles.</p>
    <AdminCustomers />
  </>;
}
