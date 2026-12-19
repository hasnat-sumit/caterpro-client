import type { Metadata } from "next";
import { ManagerPayments } from "@/components/dashboard/manager-payments";

export const metadata: Metadata = {
  title: "Payments & revenue | Manager",
  description: "Track verified revenue, outstanding payments, and transactions for your catering bookings.",
};

export default function ManagerPaymentsPage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Manager workspace</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Payments &amp; revenue</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        See payments received after completed events and follow up on bookings still awaiting customer payment.
      </p>
      <ManagerPayments />
    </>
  );
}
