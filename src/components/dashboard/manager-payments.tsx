"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Clock3, RefreshCw, ReceiptText, Wallet } from "lucide-react";
import { TransactionHistory } from "@/components/dashboard/transaction-history";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type ManagerSummary = {
  success: true;
  stats: {
    totalRevenueReceived: number;
    successfulTransactions: number;
    completedAwaitingPayment: number;
  };
};

type ManagerBooking = {
  _id: string;
  customerName: string;
  customerEmail: string;
  package: { name: string };
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
};

function formatEventDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function ManagerPayments() {
  const [summary, setSummary] = useState<ManagerSummary["stats"] | null>(null);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [summaryResponse, bookingsResponse] = await Promise.all([
        authenticatedApiFetch("/api/manager/dashboard/summary"),
        authenticatedApiFetch("/api/manager/bookings"),
      ]);
      if (!summaryResponse.ok) {
        setError(await apiErrorMessage(summaryResponse, "Couldn’t load payment summary."));
        return;
      }
      if (!bookingsResponse.ok) {
        setError(await apiErrorMessage(bookingsResponse, "Couldn’t load bookings awaiting payment."));
        return;
      }
      const summaryResult = (await summaryResponse.json()) as ManagerSummary;
      const bookingsResult = (await bookingsResponse.json()) as { bookings: ManagerBooking[] };
      setSummary(summaryResult.stats);
      setBookings(bookingsResult.bookings);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load payment details.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const awaitingPayment = bookings.filter(
    (booking) => booking.status === "completed" && booking.paymentStatus !== "paid",
  );
  const outstandingTotal = awaitingPayment.reduce((total, booking) => total + booking.totalAmount, 0);

  return (
    <>
      <div className="mt-8 flex items-center justify-between gap-3">
        <h2 className="display-heading text-2xl sm:text-3xl">Revenue overview</h2>
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
          disabled={isLoading}
          onClick={() => setRefreshKey((value) => value + 1)}
          type="button"
        >
          <RefreshCw aria-hidden="true" className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-center">
          <p className="text-sm text-destructive" role="alert">{error}</p>
          <button
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            onClick={() => setRefreshKey((value) => value + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <div aria-busy="true" className="mt-5 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div className="h-32 animate-pulse rounded-2xl bg-muted" key={item} />
          ))}
          <span className="sr-only">Loading revenue summary…</span>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Verified revenue</p>
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <Wallet aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="display-heading mt-4 text-3xl text-primary">{formatPrice(summary?.totalRevenueReceived ?? 0)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Payments confirmed after completed events</p>
          </div>
          <div className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Paid transactions</p>
              <span className="grid size-9 place-items-center rounded-xl bg-secondary text-primary">
                <ReceiptText aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="display-heading mt-4 text-3xl">{summary?.successfulTransactions ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">Successful SSLCommerz payments</p>
          </div>
          <div className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Awaiting payment</p>
              <span className="grid size-9 place-items-center rounded-xl bg-amber-100 text-amber-800">
                <Clock3 aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="display-heading mt-4 text-3xl">{summary?.completedAwaitingPayment ?? awaitingPayment.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Completed bookings worth {formatPrice(outstandingTotal)} not yet paid
            </p>
          </div>
        </div>
      )}

      <section className="mt-10" aria-labelledby="awaiting-payment-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display-heading text-2xl sm:text-3xl" id="awaiting-payment-heading">
              Completed events awaiting payment
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Customers pay after service completion. Track who has settled and who still needs a reminder.
            </p>
          </div>
          <Link
            className="inline-flex min-h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:border-primary/35 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="/dashboard/manager/bookings"
          >
            Go to bookings
          </Link>
        </div>

        {!isLoading && !error && (
          awaitingPayment.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
              <p className="text-sm text-muted-foreground">No completed events are waiting for payment.</p>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {awaitingPayment.map((booking) => (
                <li
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  key={booking._id}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{booking.package.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.customerName} · {booking.customerEmail}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Event {formatEventDate(booking.eventDate)} · {booking.guestCount} guests
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.paymentStatus === "failed" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"
                    }`}>
                      Payment {booking.paymentStatus}
                    </span>
                    <p className="font-semibold text-primary">{formatPrice(booking.totalAmount)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )
        )}
      </section>

      <section className="mt-12" aria-labelledby="manager-transactions-heading">
        <h2 className="display-heading text-2xl sm:text-3xl" id="manager-transactions-heading">
          Transaction history
        </h2>
        <TransactionHistory scope="manager" />
      </section>
    </>
  );
}
