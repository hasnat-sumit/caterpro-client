import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin-overview";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Monitor CaterPro accounts, bookings, and verified revenue.",
};

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
