import type { Metadata } from "next";
import { TransactionHistory } from "@/components/dashboard/transaction-history";

export const metadata: Metadata = { title: "Payment history", description: "Review payments for your CaterPro bookings." };

export default function CustomerTransactionsPage() {
  return <><p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Customer workspace</p><h1 className="display-heading mt-2 text-4xl sm:text-5xl">Payment history</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">See verified payments associated with your completed bookings.</p><TransactionHistory scope="customer" /></>;
}
