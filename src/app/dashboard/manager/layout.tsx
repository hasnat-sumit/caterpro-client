import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function ManagerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell expectedRole="catering_manager">{children}</DashboardShell>;
}
