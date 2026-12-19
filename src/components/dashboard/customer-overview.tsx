"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardList, ReceiptText, Wallet } from "lucide-react";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type CustomerBooking = {
  _id: string;
  package: { name: string };
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};
type CustomerStats = { totalBookings: number; pendingRequests: number; confirmedBookings: number; completedEvents: number; totalAmountPaid: number };
type SummaryResponse = { stats: CustomerStats; recentBookings: CustomerBooking[] };

const emptyStats: CustomerStats = { totalBookings: 0, pendingRequests: 0, confirmedBookings: 0, completedEvents: 0, totalAmountPaid: 0 };

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function CustomerOverview() {
  const [stats, setStats] = useState<CustomerStats>(emptyStats);
  const [recentBookings, setRecentBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await authenticatedApiFetch("/api/customer/bookings/dashboard/summary");
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load your dashboard."));
          return;
        }
        const result = (await response.json()) as SummaryResponse;
        if (active) { setStats(result.stats); setRecentBookings(result.recentBookings); }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load your dashboard.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const cards = [
    { label: "Total bookings", value: stats.totalBookings, detail: "All submitted requests", icon: ClipboardList },
    { label: "Pending requests", value: stats.pendingRequests, detail: "Waiting for manager review", icon: ReceiptText },
    { label: "Confirmed bookings", value: stats.confirmedBookings, detail: "Accepted and in progress", icon: CalendarCheck },
    { label: "Completed events", value: stats.completedEvents, detail: "Successfully delivered", icon: CalendarCheck },
    { label: "Total amount paid", value: formatPrice(stats.totalAmountPaid), detail: "Verified payments", icon: Wallet },
  ];

  return <div>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Customer workspace</p><h1 className="display-heading mt-2 text-4xl sm:text-5xl">Your catering plans.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Keep track of event requests, confirmed services, and payment progress.</p></div><Link className="inline-flex min-h-10 items-center gap-2 self-start rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90" href="/packages">Explore packages <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
    {error && <p className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    {isLoading ? <div aria-busy="true" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5].map((item) => <div className="h-36 animate-pulse rounded-2xl bg-muted" key={item} />)}<span className="sr-only">Loading customer dashboard…</span></div> : <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map(({ label, value, detail, icon: Icon }) => <article className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={label}><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{label}</p><span className="grid size-9 place-items-center rounded-xl bg-secondary text-primary"><Icon aria-hidden="true" className="size-4" /></span></div><p className="display-heading mt-4 text-3xl">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></article>)}</div>}
    <section className="mt-10"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Recent activity</p><h2 className="display-heading mt-1 text-3xl">Recent bookings</h2></div><Link className="text-sm font-semibold text-primary hover:underline" href="/dashboard/customer/bookings">All bookings</Link></div>
      {recentBookings.length ? <div className="mt-4 space-y-3">{recentBookings.map((booking) => <article className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4" key={booking._id}><div><h3 className="font-semibold">{booking.package.name}</h3><p className="mt-1 text-sm text-muted-foreground">{formatDate(booking.eventDate)} · {booking.guestCount} guests</p></div><div className="text-right"><p className="font-semibold text-primary">{formatPrice(booking.totalAmount)}</p><p className="mt-1 text-xs capitalize text-muted-foreground">{booking.status.replaceAll("_", " ")} · {booking.status === "completed" && booking.paymentStatus !== "paid" ? "awaiting payment" : booking.paymentStatus}</p></div></article>)}</div> : !isLoading && <div className="mt-4 rounded-2xl border border-dashed border-border p-7 text-center"><p className="text-sm text-muted-foreground">No booking activity yet. Explore packages to plan your event.</p><Link className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted" href="/packages">Browse catering <ArrowRight aria-hidden="true" className="size-4" /></Link></div>}
    </section>
  </div>;
}
