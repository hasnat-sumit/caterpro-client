"use client";

import { useEffect, useState } from "react";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type Transaction = {
  _id: string;
  tranId: string;
  bookingId: string;
  customerId: string;
  managerId: string;
  customerName: string;
  customerEmail: string;
  managerName: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  paymentMethod?: string;
  bankTransactionId?: string;
  createdAt: string;
};

const endpoints = {
  customer: "/api/payments/customer/transactions",
  manager: "/api/payments/manager/transactions",
  admin: "/api/payments/admin/transactions",
};

export function TransactionHistory({ scope }: { scope: keyof typeof endpoints }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await authenticatedApiFetch(`${endpoints[scope]}${scope === "admin" && status ? `?status=${encodeURIComponent(status)}` : ""}`);
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load transactions."));
          return;
        }
        const result = (await response.json()) as { transactions: Transaction[] };
        if (active) setTransactions(result.transactions);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load transactions.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [scope, status]);

  const revenue = transactions.filter((item) => item.status === "paid").reduce((total, item) => total + item.amount, 0);
  return <div className="mt-8">
    {error && <p className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    {scope === "admin" && <label className="mb-5 block max-w-xs space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Transaction status<select className="min-h-10 w-full rounded-xl border border-input bg-card px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setStatus(event.target.value)} value={status}><option value="">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select></label>}
    {!isLoading && <div className="mb-5 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Transactions</p><p className="display-heading mt-2 text-3xl">{transactions.length}</p></div><div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Verified paid amount</p><p className="display-heading mt-2 text-3xl text-primary">{formatPrice(revenue)}</p></div></div>}
    {isLoading ? <div aria-busy="true" className="space-y-3">{[1, 2, 3].map((item) => <div className="h-24 animate-pulse rounded-2xl bg-muted" key={item} />)}<span className="sr-only">Loading transactions…</span></div> : transactions.length ? <div className="space-y-3">{transactions.map((item) => <article className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between" key={item._id}><div className="min-w-0"><p className="font-semibold">{item.tranId}</p><p className="mt-1 truncate text-xs text-muted-foreground">Booking {item.bookingId}</p>{scope === "admin" && <p className="mt-1 text-xs text-muted-foreground">{item.customerName} ({item.customerEmail}) · {item.managerName}</p>}{scope === "manager" && <p className="mt-1 text-xs text-muted-foreground">Customer: {item.customerName}</p>}<p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt))}{item.paymentMethod ? ` · ${item.paymentMethod}` : ""}{item.bankTransactionId ? ` · Ref ${item.bankTransactionId}` : ""}</p></div><div className="flex items-center gap-3 sm:justify-end"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${item.status === "paid" ? "bg-emerald-100 text-emerald-800" : item.status === "failed" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`}>{item.status}</span><p className="font-semibold text-primary">{formatPrice(item.amount)}</p></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-border p-8 text-center"><p className="text-sm text-muted-foreground">No payment transactions yet.</p></div>}
  </div>;
}
