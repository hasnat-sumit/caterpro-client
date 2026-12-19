import type { Metadata } from "next";
import { CustomerProfile } from "@/components/dashboard/customer-profile";

export const metadata: Metadata = {
  title: "My profile | Customer",
  description: "Manage your CaterPro contact details and profile photo.",
};

export default function CustomerProfilePage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Customer workspace</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">My profile</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Keep your contact details up to date so catering partners can reach you about your events.
      </p>
      <CustomerProfile />
    </>
  );
}
