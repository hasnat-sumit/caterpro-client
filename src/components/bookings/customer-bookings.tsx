"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type BookingStatus = "pending" | "confirmed" | "rejected" | "preparation" | "in_progress" | "completed" | "cancelled";
type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

type CustomerBooking = {
  _id: string;
  package: {
    name: string;
    description?: string;
    categoryName: string | null;
    images?: string[];
    menuItems: { name: string; description: string; category: string; image?: string }[];
    additionalInfo?: string;
  };
  manager?: {
    name: string;
    businessName: string;
    businessPhone: string;
    businessAddress: string;
    businessEmail: string;
  };
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  statusHistory: { status: BookingStatus; changedAt: string }[];
  review?: { rating: number; comment: string; createdAt: string };
};

type BookingListResponse = { bookings: CustomerBooking[] };
type BookingResponse = { booking: CustomerBooking };

function getUserRole(session: ReturnType<typeof authClient.useSession>["data"]) {
  if (!session) return undefined;
  return (session.user as typeof session.user & { role?: unknown }).role;
}

function formatStatus(status: BookingStatus) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function StatusPill({ status }: { status: BookingStatus }) {
  const style = status === "completed"
    ? "bg-emerald-100 text-emerald-800"
    : status === "rejected" || status === "cancelled"
      ? "bg-red-100 text-red-800"
      : status === "confirmed" || status === "preparation" || status === "in_progress"
        ? "bg-blue-100 text-blue-800"
        : "bg-amber-100 text-amber-900";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${style}`}>{formatStatus(status)}</span>;
}

export function CustomerBookings({ bookingId }: { bookingId?: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [booking, setBooking] = useState<CustomerBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const role = getUserRole(session);

  useEffect(() => {
    if (!bookingId) return;
    const result = new URLSearchParams(window.location.search).get("payment");
    if (result === "success") {
      setPaymentNotice("Payment verified. Thank you.");
      toast.success("Payment verified. Thank you.");
    } else if (result === "failed") {
      setPaymentNotice("Payment was not confirmed. You can try again.");
      toast.error("Payment was not confirmed. You can try again.");
    } else if (result === "cancelled") {
      setPaymentNotice("Checkout was cancelled. You can try again when ready.");
      toast.info("Checkout was cancelled.");
    }
  }, [bookingId]);

  const load = useCallback(async () => {
    if (!session) return;
    setError("");
    setIsLoading(true);
    try {
      const path = bookingId
        ? `/api/customer/bookings/${encodeURIComponent(bookingId)}`
        : "/api/customer/bookings";
      const response = await authenticatedApiFetch(path);
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load your bookings."));
        return;
      }
      if (bookingId) {
        setBooking(((await response.json()) as BookingResponse).booking);
      } else {
        setBookings(((await response.json()) as BookingListResponse).bookings);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load your bookings.");
    } finally {
      setIsLoading(false);
    }
  }, [bookingId, session]);

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      setIsLoading(false);
      return;
    }
    void load();
  }, [isPending, load, refreshKey, session]);

  async function cancelBooking(id: string) {
    if (!window.confirm("Cancel this pending booking request?")) return;
    setIsCancelling(true);
    setError("");
    try {
      const response = await authenticatedApiFetch(
        `/api/customer/bookings/${encodeURIComponent(id)}/cancel`,
        { method: "PATCH" },
      );
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t cancel this booking."));
        return;
      }
      const result = (await response.json()) as BookingResponse;
      if (bookingId) setBooking(result.booking);
      setRefreshKey((current) => current + 1);
      toast.success("Booking request cancelled.");
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : "Couldn’t cancel this booking.");
    } finally {
      setIsCancelling(false);
    }
  }

  async function startPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookingId) return;
    setIsPaying(true);
    setError("");
    try {
      const response = await authenticatedApiFetch(`/api/payments/customer/bookings/${encodeURIComponent(bookingId)}`, {
        method: "POST",
        body: JSON.stringify({ phone, city, address: billingAddress }),
      });
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t start secure checkout."));
        return;
      }
      const result = (await response.json()) as { checkoutUrl: string };
      if (!result.checkoutUrl.startsWith("https://")) {
        setError("The payment provider returned an invalid checkout link.");
        return;
      }
      window.location.assign(result.checkoutUrl);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Couldn’t start secure checkout.");
    } finally {
      setIsPaying(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookingId) return;
    setIsReviewing(true);
    setError("");
    try {
      const response = await authenticatedApiFetch(`/api/customer/bookings/${encodeURIComponent(bookingId)}/review`, {
        method: "POST",
        body: JSON.stringify({ rating: Number(reviewRating), comment: reviewComment }),
      });
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t submit your review."));
        return;
      }
      const result = (await response.json()) as { review: NonNullable<CustomerBooking["review"]> };
      setBooking((current) => current ? { ...current, review: result.review } : current);
      toast.success("Thanks for sharing your review.");
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Couldn’t submit your review.");
    } finally {
      setIsReviewing(false);
    }
  }

  if (isPending || isLoading) {
    return (
      <div aria-busy="true" className="mt-8 space-y-4">
        {[1, 2, 3].map((item) => <div className="h-40 animate-pulse rounded-3xl bg-muted" key={item} />)}
        <span className="sr-only">Loading your bookings…</span>
      </div>
    );
  }

  if (!session) {
    const returnTo = bookingId
      ? `/dashboard/customer/bookings/${encodeURIComponent(bookingId)}`
      : "/dashboard/customer/bookings";
    return (
      <div className="mt-8 rounded-2xl border border-border bg-card p-7">
        <h2 className="display-heading text-2xl">Log in to view your bookings.</h2>
        <Link className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground" href={`/login?callbackURL=${encodeURIComponent(returnTo)}`}>
          Log in <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  if (role !== "customer") {
    return (
      <div className="mt-8 rounded-2xl border border-border bg-card p-7">
        <h2 className="display-heading text-2xl">Customer access required.</h2>
        <p className="mt-2 text-sm text-muted-foreground">This booking area is only for customer accounts.</p>
        <Link className="mt-5 inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted" href="/">
          Return home
        </Link>
      </div>
    );
  }

  if (error && bookingId && !booking) {
    return (
      <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
        <p className="text-sm text-destructive" role="alert">{error}</p>
        <button className="mt-4 text-sm font-semibold text-primary underline" onClick={() => setRefreshKey((key) => key + 1)} type="button">
          Try again
        </button>
      </div>
    );
  }

  if (bookingId) {
    if (!booking) return <p className="mt-8 text-sm text-muted-foreground">Booking not found.</p>;
    const awaitingPayment = booking.status === "completed" && booking.paymentStatus !== "paid";
    const bookingImage = booking.package.images?.find((image) => image.trim().length > 0);
    return (
      <div className="mt-8">
        <Link className="text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/dashboard/customer/bookings">
          ← All my bookings
        </Link>
        <div className="mt-5 rounded-[1.5rem] border border-border bg-card p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Booking details{booking.package.categoryName ? ` · ${booking.package.categoryName}` : ""}
              </p>
              <h2 className="display-heading mt-2 text-3xl">{booking.package.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">Request #{booking._id}</p>
            </div>
            <StatusPill status={booking.status} />
          </div>
          {error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}

          {bookingImage && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-muted">
              {/* Package snapshot images are supplied by the catalog API. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={`${booking.package.name} package`}
                className="aspect-[2.2] w-full object-cover"
                src={bookingImage}
              />
            </div>
          )}
          {booking.package.description && (
            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {booking.package.description}
            </p>
          )}

          <dl className="mt-7 grid gap-5 border-y border-border py-6 sm:grid-cols-2">
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Event date</dt><dd className="mt-1 font-semibold">{formatDate(booking.eventDate)}</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Guests</dt><dd className="mt-1 font-semibold">{booking.guestCount}</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Location</dt><dd className="mt-1 font-semibold">{booking.eventLocation}</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Price per guest</dt><dd className="mt-1 font-semibold">{formatPrice(booking.pricePerPerson)}</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total amount</dt><dd className="mt-1 font-semibold">{formatPrice(booking.totalAmount)}</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Payment</dt><dd className="mt-1 font-semibold capitalize">{awaitingPayment ? "Awaiting payment" : booking.paymentStatus}</dd></div>
          </dl>

          {booking.specialRequirements && (
            <section className="mt-6">
              <h3 className="text-sm font-semibold">Special requirements</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{booking.specialRequirements}</p>
            </section>
          )}

          {booking.manager && (
            <section className="mt-6 rounded-2xl bg-secondary/45 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your catering partner</p>
              <h3 className="mt-1 font-semibold text-foreground">
                {booking.manager.businessName || booking.manager.name || "Catering team"}
              </h3>
              <div className="mt-2 grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
                {booking.manager.businessName && booking.manager.name && (
                  <p>Contact person: <span className="text-foreground">{booking.manager.name}</span></p>
                )}
                {booking.manager.businessPhone && (
                  <p>
                    Phone:{" "}
                    <a className="font-medium text-primary hover:underline" href={`tel:${booking.manager.businessPhone.replace(/[^+\d]/g, "")}`}>
                      {booking.manager.businessPhone}
                    </a>
                  </p>
                )}
                {booking.manager.businessEmail && (
                  <p>
                    Email:{" "}
                    <a className="font-medium text-primary hover:underline" href={`mailto:${booking.manager.businessEmail}`}>
                      {booking.manager.businessEmail}
                    </a>
                  </p>
                )}
                {booking.manager.businessAddress && (
                  <p className="sm:col-span-2">Address: <span className="text-foreground">{booking.manager.businessAddress}</span></p>
                )}
              </div>
            </section>
          )}

          <section className="mt-6">
            <h3 className="text-sm font-semibold">Included menu items</h3>
            {booking.package.menuItems.length > 0 ? (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {booking.package.menuItems.map((item, index) => (
                  <li className="flex gap-3 rounded-xl bg-muted/70 p-4" key={`${item.name}-${index}`}>
                    {item.image && (
                      // Menu images are supplied by the catalog API.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={item.name}
                        className="size-16 shrink-0 rounded-lg object-cover"
                        src={item.image}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{item.category}</p>
                      <p className="mt-1 font-semibold">{item.name}</p>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-muted-foreground">Menu details are not available.</p>}
          </section>

          {booking.package.additionalInfo && (
            <section className="mt-6 rounded-2xl border border-border p-5">
              <h3 className="text-sm font-semibold">Package notes</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                {booking.package.additionalInfo}
              </p>
            </section>
          )}

          <div className="mt-6">
            <h3 className="text-sm font-semibold">Request progress</h3>
            <ol className="mt-3 flex flex-wrap gap-2">
              {booking.statusHistory.map((change, index) => (
                <li className="rounded-xl bg-muted px-3 py-2 text-xs capitalize text-muted-foreground" key={`${change.status}-${index}`}>
                  {formatStatus(change.status)} · {formatDate(change.changedAt)}
                </li>
              ))}
            </ol>
          </div>

          {booking.status === "pending" && (
            <button className="mt-7 min-h-10 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive transition hover:bg-destructive/5 disabled:opacity-60" disabled={isCancelling} onClick={() => void cancelBooking(booking._id)} type="button">
              {isCancelling ? "Cancelling…" : "Cancel request"}
            </button>
          )}
          {awaitingPayment && (
            <form className="mt-7 rounded-2xl bg-secondary/45 p-5" onSubmit={(event) => void startPayment(event)}>
              <h3 className="font-semibold">Pay after service completion</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">The amount is {formatPrice(booking.totalAmount)}. CaterPro verifies the payment with SSLCommerz before updating your booking.</p>
              {paymentNotice && <p className="mt-3 text-sm font-medium text-primary" role="status">{paymentNotice}</p>}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className="space-y-1 text-xs font-semibold">Phone<input className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" onChange={(event) => setPhone(event.target.value)} required value={phone} /></label>
                <label className="space-y-1 text-xs font-semibold">City<input className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" maxLength={80} minLength={2} onChange={(event) => setCity(event.target.value)} required value={city} /></label>
                <label className="space-y-1 text-xs font-semibold sm:col-span-3">Billing address<input className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" maxLength={200} minLength={5} onChange={(event) => setBillingAddress(event.target.value)} required value={billingAddress} /></label>
              </div>
              <button className="mt-4 min-h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50" disabled={isPaying} type="submit">{isPaying ? "Connecting to SSLCommerz…" : `Pay ${formatPrice(booking.totalAmount)}`}</button>
            </form>
          )}
          {booking.status === "completed" && (
            <section className="mt-7 border-t border-border pt-6">
              <h3 className="font-semibold">Your review</h3>
              {booking.review ? <div className="mt-3 rounded-xl bg-muted/60 p-4"><p className="font-semibold text-primary">{"★".repeat(booking.review.rating)}{"☆".repeat(5 - booking.review.rating)}</p><p className="mt-2 whitespace-pre-line text-sm leading-6">{booking.review.comment}</p><p className="mt-2 text-xs text-muted-foreground">Submitted {formatDate(booking.review.createdAt)}</p></div> : <form className="mt-3 grid gap-3 sm:grid-cols-[10rem_1fr_auto]" onSubmit={(event) => void submitReview(event)}><label className="space-y-1 text-xs font-semibold">Rating<select className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" onChange={(event) => setReviewRating(event.target.value)} value={reviewRating}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label><label className="space-y-1 text-xs font-semibold">Your review<textarea className="min-h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal" maxLength={1000} minLength={10} onChange={(event) => setReviewComment(event.target.value)} required value={reviewComment} /></label><button className="self-end rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-50" disabled={isReviewing} type="submit">{isReviewing ? "Sending…" : "Submit review"}</button></form>}
            </section>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3">
          <p className="text-sm text-destructive" role="alert">{error}</p>
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-primary" onClick={() => setRefreshKey((key) => key + 1)} type="button">
            <RefreshCw aria-hidden="true" className="size-4" /> Retry
          </button>
        </div>
      )}
      {bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((item) => (
            <article className="rounded-[1.5rem] border border-border bg-card p-5 transition hover:shadow-md sm:p-6" key={item._id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.package.categoryName && <span className="text-xs font-semibold uppercase tracking-wide text-primary">{item.package.categoryName}</span>}
                    <StatusPill status={item.status} />
                  </div>
                  <h2 className="display-heading mt-2 text-2xl">{item.package.name}</h2>
                </div>
                <p className="text-lg font-semibold text-primary">{formatPrice(item.totalAmount)}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2"><CalendarDays aria-hidden="true" className="size-4 text-primary" />{formatDate(item.eventDate)}</span>
                <span className="inline-flex items-center gap-2"><Users aria-hidden="true" className="size-4 text-primary" />{item.guestCount} guests</span>
                <span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{item.eventLocation}</span>
                <span className="capitalize">{item.status === "completed" && item.paymentStatus !== "paid" ? "Awaiting payment" : item.paymentStatus}</span>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                {item.status === "pending" ? (
                  <button className="text-sm font-semibold text-destructive underline-offset-4 hover:underline disabled:opacity-60" disabled={isCancelling} onClick={() => void cancelBooking(item._id)} type="button">
                    {isCancelling ? "Cancelling…" : "Cancel request"}
                  </button>
                ) : <span />}
                <Link className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold transition hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`/dashboard/customer/bookings/${encodeURIComponent(item._id)}`}>
                  View details <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <h2 className="display-heading text-3xl">No bookings yet.</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Your booking requests and event updates will appear here.</p>
          <Link className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground" href="/packages">
            Explore catering <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
