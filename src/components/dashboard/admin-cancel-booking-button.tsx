"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";

const cancellableStatuses = ["pending", "confirmed", "preparation", "in_progress"];

type AdminCancelBookingButtonProps = {
  bookingId: string;
  status: string;
  onCancelled: (bookingId: string) => void;
};

export function AdminCancelBookingButton({ bookingId, status, onCancelled }: AdminCancelBookingButtonProps) {
  const [busy, setBusy] = useState(false);

  if (!cancellableStatuses.includes(status)) return null;

  async function cancelBooking() {
    if (!window.confirm("Cancel this booking as a platform administrator? The customer and catering manager will be notified.")) return;
    setBusy(true);
    try {
      const response = await authenticatedApiFetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: "PATCH",
      });
      if (!response.ok) {
        toast.error(await apiErrorMessage(response, "Couldn’t cancel this booking."));
        return;
      }
      toast.success("Booking cancelled. The customer and manager were notified.");
      onCancelled(bookingId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn’t cancel this booking.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 flex justify-end border-t border-border pt-4">
      <button
        className="rounded-full px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50"
        disabled={busy}
        onClick={() => void cancelBooking()}
        type="button"
      >
        {busy ? "Cancelling…" : "Cancel booking (admin)"}
      </button>
    </div>
  );
}
