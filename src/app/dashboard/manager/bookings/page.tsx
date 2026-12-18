import type { Metadata } from "next";
import { ManagerBookingInbox } from "@/components/dashboard/manager-booking-inbox";

export const metadata: Metadata = {
  title: "Manager booking requests",
  description: "Review customer event requests and update their booking progress.",
};

export default function ManagerBookingsPage() {
  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Manager workspace</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Booking requests</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Review event details and the fixed package total. Update each booking through the service workflow without changing its price.
      </p>
      <ManagerBookingInbox />
    </section>
  );
}
