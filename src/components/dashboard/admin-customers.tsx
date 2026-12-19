"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, UserRound, UserRoundCog } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type Customer = { id: string; name: string; email: string; image: string | null; createdAt: string | null; bookingCount: number };
type CustomerBooking = {
  _id: string;
  package: { name: string };
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(date);
}

export function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    void (async () => {
      setIsLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (query) params.set("search", query);
        const response = await authenticatedApiFetch(`/api/admin/customers${params.size ? `?${params}` : ""}`);
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load customer accounts."));
          return;
        }
        const result = (await response.json()) as { customers: Customer[] };
        if (active) setCustomers(result.customers);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load customer accounts.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [query]);

  async function promote(customer: Customer, role: "admin" | "catering_manager") {
    const label = role === "admin" ? "administrator" : "catering manager";
    if (!window.confirm(`Promote ${customer.name || customer.email} to ${label}?`)) return;
    setError("");
    setNotice("");
    setBusyId(customer.id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/users/${encodeURIComponent(customer.id)}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, `Couldn’t promote this account to ${label}.`);
        setError(message);
        toast.error(message);
        return;
      }
      setCustomers((current) => current.filter((item) => item.id !== customer.id));
      setNotice(`${customer.name || customer.email} is now a ${label}.`);
      toast.success(`${customer.name || customer.email} is now a ${label}.`);
    } catch (promoteError) {
      const message = promoteError instanceof Error ? promoteError.message : `Couldn’t promote this account to ${label}.`;
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Showing {customers.length} customer account{customers.length === 1 ? "" : "s"}{query ? ` matching “${query}”` : ""}</p></div>
      <label className="mt-5 flex min-h-11 max-w-lg items-center gap-3 rounded-xl border border-input bg-card px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring"><Search aria-hidden="true" className="size-4 shrink-0" /><span className="sr-only">Search customers by name or email</span><input className="w-full bg-transparent text-sm text-foreground outline-none" onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" value={search} /></label>
      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      {isLoading ? <div aria-busy="true" className="mt-5 space-y-3">{[1, 2, 3].map((item) => <div className="h-24 animate-pulse rounded-2xl bg-muted" key={item} />)}<span className="sr-only">Loading customers…</span></div> : customers.length ? (
        <div className="mt-5 space-y-3">
          {customers.map((customer) => <article className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5" key={customer.id}>
            <div className="flex min-w-0 items-center gap-3">
              {customer.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="size-11 rounded-xl object-cover" src={customer.image} />
              ) : <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><UserRound className="size-5" /></span>}
              <div className="min-w-0"><h2 className="truncate font-semibold">{customer.name || "Customer"}</h2><p className="truncate text-sm text-muted-foreground">{customer.email}</p><p className="mt-1 text-xs text-muted-foreground">{customer.bookingCount} bookings · joined {formatDate(customer.createdAt)}</p></div>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <button className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50" disabled={busyId === customer.id} onClick={() => void promote(customer, "catering_manager")} type="button"><UserRoundCog aria-hidden="true" className="size-4" /> Authorize manager</button>
              <button className="min-h-9 rounded-full px-3 text-sm font-semibold text-primary hover:bg-primary/5 disabled:opacity-50" disabled={busyId === customer.id} onClick={() => void promote(customer, "admin")} type="button">Make admin</button>
              <Link aria-label={`View ${customer.name || customer.email}`} className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground" href={`/dashboard/admin/customers/${encodeURIComponent(customer.id)}`}>Details <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
            </div>
          </article>)}
        </div>
      ) : <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center"><h2 className="display-heading text-3xl">{query ? "No customers match your search." : "No customer accounts yet."}</h2><p className="mt-3 text-sm text-muted-foreground">{query ? "Try another name or email." : "New customer accounts will appear here."}</p></div>}
    </div>
  );
}

export function AdminCustomerDetails({ customerId }: { customerId: string }) {
  const [customer, setCustomer] = useState<Omit<Customer, "bookingCount"> | null>(null);
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await authenticatedApiFetch(`/api/admin/customers/${encodeURIComponent(customerId)}`);
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load customer details."));
          return;
        }
        const result = (await response.json()) as { customer: Omit<Customer, "bookingCount">; bookings: CustomerBooking[] };
        if (active) { setCustomer(result.customer); setBookings(result.bookings); }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load customer details.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [customerId]);

  if (isLoading) return <div aria-busy="true" className="mt-8 space-y-3"><div className="h-36 animate-pulse rounded-3xl bg-muted" /><div className="h-64 animate-pulse rounded-3xl bg-muted" /><span className="sr-only">Loading customer details…</span></div>;
  if (!customer) return <div className="mt-8"><Link className="text-sm font-semibold text-primary hover:underline" href="/dashboard/admin/customers">Back to customers</Link>{error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}</div>;

  return <div className="mt-8">
    <Link className="text-sm font-semibold text-muted-foreground hover:text-foreground" href="/dashboard/admin/customers">← All customers</Link>
    <section className="mt-4 rounded-[1.5rem] border border-border bg-card p-6 shadow-sm"><div className="flex items-center gap-4">{customer.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" className="size-14 rounded-2xl object-cover" src={customer.image} />
    ) : <span aria-hidden="true" className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary"><UserRound className="size-6" /></span>}<div><h2 className="display-heading text-2xl">{customer.name || "Customer"}</h2><p className="mt-1 text-sm text-muted-foreground">{customer.email}</p><p className="mt-1 text-xs text-muted-foreground">Joined {formatDate(customer.createdAt)}</p></div></div></section>
    <section className="mt-8"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Customer activity</p><h2 className="display-heading mt-1 text-3xl">Bookings ({bookings.length})</h2>
      {bookings.length ? <div className="mt-4 space-y-3">{bookings.map((booking) => <article className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4" key={booking._id}><div><h3 className="font-semibold">{booking.package.name}</h3><p className="mt-1 text-sm text-muted-foreground">{booking.eventDate} · {booking.guestCount} guests</p></div><div className="text-right"><p className="font-semibold text-primary">{formatPrice(booking.totalAmount)}</p><p className="mt-1 text-xs capitalize text-muted-foreground">{booking.status.replaceAll("_", " ")} · {booking.paymentStatus}</p></div></article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">No bookings found for this customer.</p>}
    </section>
  </div>;
}
