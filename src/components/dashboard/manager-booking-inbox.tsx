"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, MapPin, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type BookingStatus = "pending" | "confirmed" | "rejected" | "preparation" | "in_progress" | "completed" | "cancelled";
type BookingRecord = {
  _id: string;
  customerName: string;
  customerEmail: string;
  package: {
    name: string;
    categoryName: string | null;
    pricePerPerson: number;
    minimumGuests: number;
    menuItems: { name: string; description: string; category: string }[];
  };
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
};
type BookingListResponse = { bookings: BookingRecord[] };
type BookingResponse = { booking: BookingRecord | null };

const statusFilters: { value: BookingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "New requests" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

function displayStatus(status: BookingStatus) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function nextAction(status: BookingStatus): { status: BookingStatus; label: string } | null {
  if (status === "pending") return { status: "confirmed", label: "Accept request" };
  if (status === "confirmed") return { status: "preparation", label: "Start preparation" };
  if (status === "preparation") return { status: "in_progress", label: "Mark in progress" };
  if (status === "in_progress") return { status: "completed", label: "Mark completed" };
  return null;
}

function statusColor(status: BookingStatus) {
  if (status === "completed") return "bg-emerald-100 text-emerald-800";
  if (status === "rejected" || status === "cancelled") return "bg-red-100 text-red-800";
  if (status === "confirmed" || status === "preparation" || status === "in_progress") return "bg-blue-100 text-blue-800";
  return "bg-amber-100 text-amber-900";
}

export function ManagerBookingInbox({ eventsOnly = false }: { eventsOnly?: boolean }) {
  const { data: session, isPending } = authClient.useSession();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadBookings = useCallback(async () => {
    if (!session) return;
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/manager/bookings");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load booking requests."));
        return;
      }
      const result = (await response.json()) as BookingListResponse;
      setBookings(result.bookings);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load booking requests.");
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending && session) void loadBookings();
    if (!isPending && !session) setIsLoading(false);
  }, [isPending, loadBookings, reloadKey, session]);

  async function updateStatus(booking: BookingRecord, status: BookingStatus, label: string) {
    const confirmMessage = status === "rejected"
      ? "Reject this booking request?"
      : status === "completed"
        ? "Mark this event as completed? This will make payment available to the customer."
        : `${label}?`;
    if (!window.confirm(confirmMessage)) return;

    setUpdatingId(booking._id);
    setError("");
    try {
      const response = await authenticatedApiFetch(
        `/api/manager/bookings/${encodeURIComponent(booking._id)}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) },
      );
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update this booking.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as BookingResponse;
      if (result.booking) {
        setBookings((current) => current.map((item) => item._id === booking._id ? result.booking! : item));
      }
      toast.success(status === "rejected" ? "Booking request rejected." : `Booking marked as ${displayStatus(status)}.`);
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Couldn’t update this booking.";
      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  }

  async function rejectBooking(booking: BookingRecord) {
    await updateStatus(booking, "rejected", "Reject request");
  }

  if (isPending || isLoading) {
    return (
      <div aria-busy="true" className="mt-8 space-y-4">
        {[1, 2, 3].map((item) => <div className="h-64 animate-pulse rounded-3xl bg-muted" key={item} />)}
        <span className="sr-only">Loading booking requests…</span>
      </div>
    );
  }

  const eventStatuses: BookingStatus[] = ["confirmed", "preparation", "in_progress", "completed"];
  const visibleStatuses = eventsOnly
    ? statusFilters.filter((item) => item.value === "all" || eventStatuses.includes(item.value))
    : statusFilters;
  const scopedBookings = eventsOnly ? bookings.filter((booking) => eventStatuses.includes(booking.status)) : bookings;
  const filtered = filter === "all" ? scopedBookings : scopedBookings.filter((booking) => booking.status === filter);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2" aria-label={eventsOnly ? "Filter events" : "Filter booking requests"}>
        {visibleStatuses.map((item) => (
          <button
            aria-pressed={filter === item.value}
            className={`min-h-9 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${filter === item.value ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground"}`}
            key={item.value}
            onClick={() => setFilter(item.value)}
            type="button"
          >
            {item.label}
          </button>
        ))}
        <button className="ml-auto inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold text-muted-foreground hover:text-primary" onClick={() => setReloadKey((key) => key + 1)} type="button">
          <RefreshCw aria-hidden="true" className="size-3.5" /> Refresh
        </button>
      </div>

      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}

      {filtered.length > 0 ? (
        <div className="mt-5 space-y-4">
          {filtered.map((booking) => {
            const action = nextAction(booking.status);
            return (
              <article className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm sm:p-6" key={booking._id}>
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {booking.package.categoryName && <span className="text-xs font-semibold uppercase tracking-wide text-primary">{booking.package.categoryName}</span>}
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColor(booking.status)}`}>{displayStatus(booking.status)}</span>
                    </div>
                    <h2 className="display-heading mt-2 text-2xl">{booking.package.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Request #{booking._id}</p>
                  </div>
                  <div className="text-left lg:text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fixed package total</p>
                    <p className="display-heading mt-1 text-2xl text-primary">{formatPrice(booking.totalAmount)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatPrice(booking.pricePerPerson)} × {booking.guestCount} guests</p>
                  </div>
                </div>

                <dl className="mt-5 grid gap-x-5 gap-y-4 border-y border-border py-5 sm:grid-cols-2 xl:grid-cols-4">
                  <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</dt><dd className="mt-1 font-semibold">{booking.customerName}</dd><dd className="text-sm text-muted-foreground">{booking.customerEmail}</dd></div>
                  <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Event date</dt><dd className="mt-1 inline-flex items-center gap-2 font-semibold"><CalendarDays aria-hidden="true" className="size-4 text-primary" />{formatDate(booking.eventDate)}</dd></div>
                  <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Guests</dt><dd className="mt-1 inline-flex items-center gap-2 font-semibold"><Users aria-hidden="true" className="size-4 text-primary" />{booking.guestCount}</dd></div>
                  <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Event location</dt><dd className="mt-1 inline-flex items-start gap-2 font-semibold"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{booking.eventLocation}</dd></div>
                </dl>

                <details className="mt-4 rounded-xl bg-muted/55 p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-foreground">Package menu and customer notes</summary>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary">Included menu</p>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {booking.package.menuItems.map((item, index) => (
                      <li className="rounded-lg bg-background p-3" key={`${item.name}-${index}`}>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.category}</p>
                        <p className="mt-1 text-sm font-semibold">{item.name}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">Special requirements</p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">{booking.specialRequirements || "No additional requirements provided."}</p>
                </details>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Payment status: <span className="font-semibold capitalize">{booking.status === "completed" && booking.paymentStatus !== "paid" ? "Awaiting payment" : booking.paymentStatus}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {booking.status === "pending" && (
                      <button className="min-h-10 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive transition hover:bg-destructive/5 disabled:opacity-60" disabled={updatingId === booking._id} onClick={() => void rejectBooking(booking)} type="button">
                        Reject
                      </button>
                    )}
                    {action && (
                      <button className="min-h-10 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60" disabled={updatingId === booking._id} onClick={() => void updateStatus(booking, action.status, action.label)} type="button">
                        {updatingId === booking._id ? "Updating…" : action.label}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <h2 className="display-heading text-3xl">{filter === "all" ? (eventsOnly ? "No events scheduled yet." : "No booking requests yet.") : `No ${displayStatus(filter)} ${eventsOnly ? "events" : "bookings"}.`}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{eventsOnly ? "Accepted events and their progress will appear here." : "New customer requests will appear here with their event and menu details."}</p>
        </div>
      )}
    </div>
  );
}
