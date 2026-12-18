import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { BookingRequestForm } from "@/components/bookings/booking-request-form";
import { formatPrice, getPackage } from "@/lib/catalog";

type BookPageProps = { params: Promise<{ packageId: string }> };

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { packageId } = await params;
  const item = await getPackage(packageId);
  return { title: item ? `Book ${item.name}` : "Book a catering package" };
}

export default async function BookPackagePage({ params }: BookPageProps) {
  const { packageId } = await params;
  const item = await getPackage(packageId);
  if (!item) notFound();

  return (
    <section className="site-container py-10 sm:py-14">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        href={`/packages/${encodeURIComponent(item._id)}`}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to package
      </Link>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">
            Start a booking request
          </p>
          <h1 className="display-heading mt-4 text-4xl leading-tight sm:text-5xl">
            Plan your gathering.
          </h1>
          <p className="mt-4 leading-7 text-muted-foreground">
            Share the event details with the catering team. The package price and final total are calculated from the published package and your guest count.
          </p>
          <div className="mt-7 rounded-[1.5rem] border border-border bg-card p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                <CalendarDays aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">No payment is due now.</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  The manager reviews your request first. Payment becomes available only after the event is marked completed.
                </p>
              </div>
            </div>
            <div className="mt-5 border-t border-border pt-4">
              <p className="display-heading text-2xl">{item.name}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatPrice(item.pricePerPerson)} per guest · minimum {item.minimumGuests}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-sm sm:p-8">
          <h2 className="display-heading text-3xl">Event details</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Complete the details below to send a request for this package.
          </p>
          <BookingRequestForm
            minimumGuests={item.minimumGuests}
            packageId={item._id}
            packageName={item.name}
            pricePerPerson={item.pricePerPerson}
          />
        </div>
      </div>
    </section>
  );
}
