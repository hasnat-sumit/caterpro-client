import type { Metadata } from "next";
import { ManagerOverview } from "@/components/dashboard/manager-overview";

export const metadata: Metadata = {
  title: "Manager dashboard",
  description: "Review your catering packages, booking requests, and event progress.",
};

export default function ManagerDashboardPage() {
  return <ManagerOverview />;
}
