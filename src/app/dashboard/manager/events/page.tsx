import type { Metadata } from "next";
import { ManagerBookingInbox } from "@/components/dashboard/manager-booking-inbox";

export const metadata: Metadata = {
  title: "Events | Manager",
  description: "Track confirmed events and their catering progress.",
};

export default function ManagerEventsPage() {
  return <>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Manager workspace</p>
    <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Events</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Follow accepted events through preparation, service, and completion.</p>
    <ManagerBookingInbox eventsOnly />
  </>;
}
