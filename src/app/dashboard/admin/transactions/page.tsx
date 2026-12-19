import type { Metadata } from "next";
import { TransactionHistory } from "@/components/dashboard/transaction-history";

export const metadata: Metadata = { title: "Transactions | Admin", description: "Monitor CaterPro payment transactions." };

export default function AdminTransactionsPage() {
  return <><p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p><h1 className="display-heading mt-2 text-4xl sm:text-5xl">Transactions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Review payment status and verified revenue across the platform.</p><TransactionHistory scope="admin" /></>;
}
