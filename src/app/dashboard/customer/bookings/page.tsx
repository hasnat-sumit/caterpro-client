import type { Metadata } from "next";
import { CustomerBookings } from "@/components/bookings/customer-bookings";

export const metadata: Metadata = {
  title: "My bookings",
  description: "Review your CaterPro booking requests and event progress.",
};

export default function CustomerBookingsPage() {
  return (
    <section className="site-container py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Customer dashboard</p>
      <h1 className="display-heading mt-3 text-4xl sm:text-5xl">My bookings</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Follow your requests, event details, and payment status in one place.
      </p>
      <CustomerBookings />
    </section>
  );
}
