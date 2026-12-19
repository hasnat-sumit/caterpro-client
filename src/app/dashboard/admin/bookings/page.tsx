import type { Metadata } from "next";
import { AdminBookings } from "@/components/dashboard/admin-platform-activity";

export const metadata: Metadata = { title: "All bookings | Admin", description: "Search and review CaterPro bookings." };

export default function AdminBookingsPage() {
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">All bookings</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Search customer bookings and filter by manager, event date, booking status, and payment status.</p>
    <AdminBookings />
  </>;
}
