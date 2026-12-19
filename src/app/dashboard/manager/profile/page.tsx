import type { Metadata } from "next";
import { ManagerProfile } from "@/components/dashboard/manager-profile";

export const metadata: Metadata = { title: "Business profile | Manager", description: "Update your catering business information." };

export default function ManagerProfilePage() {
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Manager workspace</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Business profile</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Share accurate contact and business information with CaterPro customers.</p>
    <ManagerProfile />
  </>;
}
