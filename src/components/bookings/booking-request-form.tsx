"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type BookingRequestFormProps = {
  packageId: string;
  packageName: string;
  pricePerPerson: number;
  minimumGuests: number;
};

type CreatedBookingResponse = {
  success: boolean;
  booking?: { _id: string };
};

function safeRole(session: ReturnType<typeof authClient.useSession>["data"]) {
  if (!session) return undefined;
  const user = session.user as typeof session.user & { role?: unknown };
  return user.role;
}

function tomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingRequestForm({
  packageId,
  packageName,
  pricePerPerson,
  minimumGuests,
}: BookingRequestFormProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(minimumGuests));
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const role = safeRole(session);
  const guestCountNumber = Number(guestCount);
  const estimate = Number.isSafeInteger(guestCountNumber) && guestCountNumber >= minimumGuests
    ? guestCountNumber * pricePerPerson
    : null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await authenticatedApiFetch("/api/customer/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId,
          eventDate,
          eventLocation: eventLocation.trim(),
          guestCount: guestCountNumber,
          specialRequirements: specialRequirements.trim(),
        }),
      });
      if (!response.ok) {
        setError(await apiErrorMessage(response, "We couldn’t submit your booking request."));
        return;
      }
      const result = (await response.json()) as CreatedBookingResponse;
      if (!result.booking?._id) {
        setError("The booking was submitted, but we couldn’t open its details. Check your bookings.");
        router.push("/dashboard/customer/bookings");
        return;
      }
      router.push(`/dashboard/customer/bookings/${encodeURIComponent(result.booking._id)}`);
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "We couldn’t reach CaterPro. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div aria-busy="true" className="mt-8 h-72 animate-pulse rounded-3xl bg-muted">
        <span className="sr-only">Checking your account…</span>
      </div>
    );
  }

  if (!session) {
    const returnTo = `/packages/${encodeURIComponent(packageId)}/book`;
    const callbackURL = encodeURIComponent(returnTo);
    return (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="display-heading text-2xl">Log in to request this package.</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your package and event details will be ready when you return.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href={`/login?callbackURL=${callbackURL}`}
        >
          Log in to continue <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <p className="mt-4 text-sm text-muted-foreground">
          New to CaterPro?{" "}
          <Link className="font-semibold text-primary underline-offset-4 hover:underline" href={`/register?callbackURL=${callbackURL}`}>
            Create an account
          </Link>
        </p>
      </div>
    );
  }

  if (role !== "customer") {
    return (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="display-heading text-2xl">Customer account required.</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Booking requests are available from a customer account. Your account role cannot be changed here.
        </p>
        <Link className="mt-5 inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-semibold transition hover:bg-muted" href="/">
          Return to CaterPro
        </Link>
      </div>
    );
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={submit}>
      <div className="rounded-2xl bg-secondary/55 p-4">
        <p className="font-semibold text-secondary-foreground">{packageName}</p>
        <p className="mt-1 text-sm text-secondary-foreground/80">
          {formatPrice(pricePerPerson)} per guest · minimum {minimumGuests} guests
        </p>
      </div>

      <label className="block text-sm font-medium" htmlFor="event-date">
        Event date
        <span className="relative mt-2 block">
          <CalendarDays aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
            disabled={isSubmitting}
            id="event-date"
            min={tomorrowDate()}
            onChange={(event) => setEventDate(event.target.value)}
            required
            type="date"
            value={eventDate}
          />
        </span>
      </label>

      <label className="block text-sm font-medium" htmlFor="event-location">
        Event location
        <span className="relative mt-2 block">
          <MapPin aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="street-address"
            className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
            disabled={isSubmitting}
            id="event-location"
            maxLength={500}
            minLength={3}
            onChange={(event) => setEventLocation(event.target.value)}
            placeholder="Address or venue"
            required
            value={eventLocation}
          />
        </span>
      </label>

      <label className="block text-sm font-medium" htmlFor="guest-count">
        Expected guests
        <span className="relative mt-2 block">
          <Users aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
            disabled={isSubmitting}
            id="guest-count"
            max="100000"
            min={minimumGuests}
            onChange={(event) => setGuestCount(event.target.value)}
            required
            step="1"
            type="number"
            value={guestCount}
          />
        </span>
      </label>

      <label className="block text-sm font-medium" htmlFor="special-requirements">
        Special requirements <span className="font-normal text-muted-foreground">(optional)</span>
        <textarea
          className="mt-2 min-h-28 w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
          disabled={isSubmitting}
          id="special-requirements"
          maxLength={2000}
          onChange={(event) => setSpecialRequirements(event.target.value)}
          placeholder="Dietary notes or event details for the catering team"
          value={specialRequirements}
        />
      </label>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Estimated total</span>
          <span className="display-heading text-2xl text-primary">
            {estimate === null ? "—" : formatPrice(estimate)}
          </span>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          This is an estimate using the listed per-guest price. CaterPro recalculates and stores the final amount from the package price and guest count.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <button
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-65"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Sending request…" : "Submit booking request"}
        {!isSubmitting && <ArrowRight aria-hidden="true" className="size-4" />}
      </button>
    </form>
  );
}
