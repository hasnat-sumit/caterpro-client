import type { Metadata } from "next";
import { CustomerBookings } from "@/components/bookings/customer-bookings";

type BookingPageProps = { params: Promise<{ bookingId: string }> };

export async function generateMetadata({ params }: BookingPageProps): Promise<Metadata> {
  await params;
  return {
    title: "Booking details",
    description: "Review your CaterPro event booking details and progress.",
  };
}

export default async function CustomerBookingDetailPage({ params }: BookingPageProps) {
  const { bookingId } = await params;
  return (
    <section className="site-container py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Customer dashboard</p>
      <h1 className="display-heading mt-3 text-4xl sm:text-5xl">Booking details</h1>
      <CustomerBookings bookingId={bookingId} />
    </section>
  );
}
