"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardList, Package, ReceiptText, Wallet } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type ManagerStats = {
  totalCateringPackages: number;
  totalBookingRequests: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  completedAwaitingPayment: number;
  totalRevenueReceived: number;
  successfulTransactions: number;
};

type StatsResponse = { stats: ManagerStats };

const emptyStats: ManagerStats = {
  totalCateringPackages: 0,
  totalBookingRequests: 0,
  pendingRequests: 0,
  confirmedBookings: 0,
  completedEvents: 0,
  completedAwaitingPayment: 0,
  totalRevenueReceived: 0,
  successfulTransactions: 0,
};

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: typeof Package;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="display-heading mt-4 text-3xl text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </article>
  );
}

export function ManagerOverview() {
  const { data: session, isPending } = authClient.useSession();
  const [stats, setStats] = useState<ManagerStats>(emptyStats);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || !session) return;
    let active = true;
    setIsLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await authenticatedApiFetch("/api/manager/dashboard/summary");
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load dashboard statistics."));
          return;
        }
        const result = (await response.json()) as StatsResponse;
        if (active) setStats(result.stats);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load dashboard statistics.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isPending, session]);

  const cards = [
    { label: "Catering packages", value: stats.totalCateringPackages, detail: "Your packages", icon: Package },
    { label: "Booking requests", value: stats.totalBookingRequests, detail: `${stats.pendingRequests} waiting for review`, icon: ClipboardList },
    { label: "Confirmed events", value: stats.confirmedBookings, detail: "Accepted and in preparation", icon: CalendarCheck },
    { label: "Completed events", value: stats.completedEvents, detail: `${stats.completedAwaitingPayment} awaiting payment`, icon: ReceiptText },
    { label: "Revenue received", value: formatPrice(stats.totalRevenueReceived), detail: `${stats.successfulTransactions} successful transactions`, icon: Wallet },
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Manager workspace</p>
          <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Overview</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Review customer requests, follow upcoming events, and keep an eye on your packages.
          </p>
        </div>
        <Link className="inline-flex min-h-10 items-center gap-2 self-start rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto" href="/dashboard/manager/bookings">
          View booking requests <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {error && <p className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}

      {isLoading ? (
        <div aria-busy="true" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5].map((item) => <div className="h-36 animate-pulse rounded-2xl bg-muted" key={item} />)}
          <span className="sr-only">Loading manager statistics…</span>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => <StatCard {...card} key={card.label} />)}
        </div>
      )}

      <section className="mt-10 rounded-[1.5rem] border border-border bg-card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Booking workflow</p>
        <h2 className="display-heading mt-2 text-3xl">From request to event day.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review each request, confirm or decline it, then update the event through preparation, in progress, and completed. Payment status is set by verified payment processing, never by a manager action.
        </p>
        <Link className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold transition hover:border-primary/35 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/dashboard/manager/bookings">
          Open booking inbox <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </div>
  );
}
