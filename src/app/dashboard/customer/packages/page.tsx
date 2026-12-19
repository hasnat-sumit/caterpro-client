import type { Metadata } from "next";
import { CustomerPackages } from "@/components/dashboard/customer-packages";

export const metadata: Metadata = {
  title: "Browse packages | Customer",
  description: "Explore published catering packages and find a menu for your next event.",
};

export default function CustomerPackagesPage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Customer workspace</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Browse catering packages</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Search published menus, compare per-guest pricing, and book the package that fits your gathering.
      </p>
      <CustomerPackages />
    </>
  );
}
