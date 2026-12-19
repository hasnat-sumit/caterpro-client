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
  monthlyRevenue: { year: number; month: number; revenue: number; successfulTransactions: number }[];
  statusDistribution: { status: string; count: number }[];
  popularPackages: { packageId: string; packageName: string; bookingCount: number }[];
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
  monthlyRevenue: [],
  statusDistribution: [],
  popularPackages: [],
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

      {!isLoading && <section className="mt-8 grid gap-5 xl:grid-cols-2">
        <article className="rounded-[1.5rem] border border-border bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Booking analytics</p><h2 className="display-heading mt-1 text-2xl">Status distribution</h2>
          {stats.statusDistribution.length ? <ul className="mt-5 space-y-3">{stats.statusDistribution.map((item) => { const maximum = Math.max(...stats.statusDistribution.map((entry) => entry.count), 1); return <li key={item.status}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="capitalize">{item.status.replaceAll("_", " ")}</span><span className="font-semibold">{item.count}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, (item.count / maximum) * 100)}%` }} /></div></li>; })}</ul> : <p className="mt-4 text-sm text-muted-foreground">Booking statuses will appear after customers submit requests.</p>}
        </article>
        <article className="rounded-[1.5rem] border border-border bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Popular packages</p><h2 className="display-heading mt-1 text-2xl">Most requested</h2>
          {stats.popularPackages.length ? <ol className="mt-5 space-y-3">{stats.popularPackages.map((item, index) => <li className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 p-3" key={item.packageId}><span className="min-w-0 truncate text-sm font-medium">{index + 1}. {item.packageName}</span><span className="shrink-0 text-xs font-semibold text-primary">{item.bookingCount} bookings</span></li>)}</ol> : <p className="mt-4 text-sm text-muted-foreground">Popular packages will appear after bookings are submitted.</p>}
        </article>
        <article className="rounded-[1.5rem] border border-border bg-card p-6 xl:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Verified transactions</p><h2 className="display-heading mt-1 text-2xl">Monthly revenue</h2>
          {stats.monthlyRevenue.length ? <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">{stats.monthlyRevenue.slice(-6).map((item) => { const max = Math.max(...stats.monthlyRevenue.map((entry) => entry.revenue), 1); const label = new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(Date.UTC(item.year, item.month - 1, 1))); return <div className="flex flex-col items-center gap-2" key={`${item.year}-${item.month}`}><div className="flex h-28 w-full items-end rounded-xl bg-muted p-2"><div aria-label={formatPrice(item.revenue)} className="w-full rounded-md bg-primary" style={{ height: `${Math.max(5, (item.revenue / max) * 100)}%` }} /></div><span className="text-xs text-muted-foreground">{label} ’{String(item.year).slice(-2)}</span><span className="text-[0.7rem] font-semibold">{formatPrice(item.revenue)}</span></div>; })}</div> : <p className="mt-4 text-sm text-muted-foreground">Monthly revenue will appear after verified payments.</p>}
        </article>
      </section>}
    </div>
  );
}
