"use client";

import React, { useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { buildTelHref, cn, formatINR, formatTimeIST } from "@/lib/utils";
import type { BookingStatus } from "@/types/database";

interface BookingRow {
  id: string;
  customer_name: string;
  customer_phone: string;
  pickup_location: string;
  destination_name: string;
  trip_type?: string;
  ride_date?: string | null;
  pickup_time?: string | null;
  waiting_enabled?: boolean;
  waiting_duration_minutes?: number;
  return_option?: string | null;
  return_date?: string | null;
  return_time?: string | null;
  estimated_fare: number | null;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
}

export function BookingsClient({
  initialBookings,
}: {
  initialBookings: BookingRow[];
}) {
  const [bookings, setBookings] = useState<BookingRow[]>(initialBookings);
  const [filter, setFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (bookingId: string, status: BookingStatus) => {
    setUpdatingId(bookingId);
    try {
      const res = await fetch("/api/admin/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_booking_status", bookingId, status }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const visible =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "completed", "declined", "cancelled"].map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={cn(
                "h-10 rounded-lg border px-3.5 text-xs font-semibold capitalize cursor-pointer",
                filter === st
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E5E7EB] bg-white text-[#171717]"
              )}
            >
              {st}
            </button>
          )
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#667085]">
          No booking requests in this category.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-base font-bold text-[#171717]">
                    {b.pickup_location} → {b.destination_name}
                  </div>
                  <div className="text-xs text-[#667085] mt-0.5">
                    {b.customer_name} · {b.customer_phone} ·{" "}
                    {formatTimeIST(b.created_at)}
                  </div>
                </div>

                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold capitalize",
                    b.status === "pending"
                      ? "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]"
                      : b.status === "confirmed" || b.status === "completed"
                      ? "bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]"
                      : "bg-[#F6F7F8] text-[#667085] border border-[#E5E7EB]"
                  )}
                >
                  {b.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#667085]">
                {b.ride_date && <span>Date: {b.ride_date}</span>}
                {b.pickup_time && <span>Time: {b.pickup_time}</span>}
                {b.trip_type && (
                  <span>
                    Trip: {b.trip_type === "round_trip" ? "Round Trip" : "One Way"}
                  </span>
                )}
                {b.estimated_fare !== null && (
                  <span>Est. Fare: {formatINR(b.estimated_fare)}</span>
                )}
                {b.notes && <span>Notes: {b.notes}</span>}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={buildTelHref(b.customer_phone)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 text-xs font-semibold text-[#171717]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call</span>
                </a>
                <a
                  href={`https://wa.me/91${b.customer_phone.replace(/\D/g, "").slice(-10)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#168A43] px-3 text-xs font-semibold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>

                {b.status === "pending" && (
                  <>
                    <button
                      type="button"
                      disabled={updatingId === b.id}
                      onClick={() => handleStatusChange(b.id, "confirmed")}
                      className="h-9 rounded-lg bg-[#FFC928] px-3 text-xs font-semibold text-[#171717] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === b.id}
                      onClick={() => handleStatusChange(b.id, "declined")}
                      className="h-9 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Decline
                    </button>
                  </>
                )}

                {b.status === "confirmed" && (
                  <button
                    type="button"
                    disabled={updatingId === b.id}
                    onClick={() => handleStatusChange(b.id, "completed")}
                    className="h-9 rounded-lg bg-[#15803D] px-3 text-xs font-semibold text-white cursor-pointer"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
