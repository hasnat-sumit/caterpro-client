import type { Metadata } from "next";
import { CustomerOverview } from "@/components/dashboard/customer-overview";

export const metadata: Metadata = {
  title: "Customer dashboard",
  description: "Track your CaterPro bookings and event progress.",
};

export default function CustomerDashboardPage() {
  return <CustomerOverview />;
}
