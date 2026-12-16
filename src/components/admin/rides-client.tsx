"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatINR } from "@/lib/utils";

interface DestOption {
  id: string;
  name: string;
  starting_location: string;
  road_distance_km: number;
  suggested_fare: number | null;
}

interface RideRecord {
  id: string;
  ride_date: string;
  ride_time: string;
  destination_name_snapshot: string;
  distance_km_snapshot: number | null;
  actual_fare: number;
  payment_method: "cash" | "upi";
  booking_source: string;
  notes: string | null;
}

interface RidesClientProps {
  destinations: DestOption[];
  initialRides: RideRecord[];
  todayIST: string;
  todayAdjustment: {
    total_reported_rides: number;
    total_reported_cash: number;
    total_reported_upi: number;
    unrecorded_rides_delta: number;
    unrecorded_cash_delta: number;
    unrecorded_upi_delta: number;
  } | null;
}

export function RidesClient({
  destinations,
  initialRides,
  todayIST,
  todayAdjustment,
}: RidesClientProps) {
  const [tab, setTab] = useState<"add" | "eod">("add");
  const [rides, setRides] = useState<RideRecord[]>(initialRides);

  // Add Ride State
  const [selectedDestId, setSelectedDestId] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [actualFare, setActualFare] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi">("cash");
  const [bookingSource, setBookingSource] = useState("roadside");
  const [rideDate, setRideDate] = useState(todayIST);
  const [notes, setNotes] = useState("");
  const [savingRide, setSavingRide] = useState(false);
  const [rideMsg, setRideMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // EOD State
  const todayRecorded = useMemo(() => {
    const list = rides.filter((r) => r.ride_date === todayIST);
    const cash = list
      .filter((r) => r.payment_method === "cash")
      .reduce((s, r) => s + Number(r.actual_fare), 0);
    const upi = list
      .filter((r) => r.payment_method === "upi")
      .reduce((s, r) => s + Number(r.actual_fare), 0);
    return { count: list.length, cash, upi };
  }, [rides, todayIST]);

  const [eodRides, setEodRides] = useState(
    String(todayAdjustment?.total_reported_rides ?? todayRecorded.count)
  );
  const [eodCash, setEodCash] = useState(
    String(todayAdjustment?.total_reported_cash ?? todayRecorded.cash)
  );
  const [eodUpi, setEodUpi] = useState(
    String(todayAdjustment?.total_reported_upi ?? todayRecorded.upi)
  );
  const [eodNotes, setEodNotes] = useState("");
  const [savingEod, setSavingEod] = useState(false);
  const [eodMsg, setEodMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const selectedDest = destinations.find((d) => d.id === selectedDestId) ?? null;

  const handleSelectDest = (id: string) => {
    setSelectedDestId(id);
    const found = destinations.find((d) => d.id === id);
    if (found) {
      setCustomLabel(found.name);
      if (found.suggested_fare !== null) {
        setActualFare(String(found.suggested_fare));
      }
    }
  };

  const handleAddRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRide(true);
    setRideMsg(null);
    try {
      const res = await fetch("/api/admin/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_ride",
          rideDate,
          destinationId: selectedDest?.id || null,
          destinationName: customLabel || selectedDest?.name || "Local Ride",
          startingLocation: selectedDest?.starting_location || "Mudipu",
          distanceKm: selectedDest?.road_distance_km ?? null,
          suggestedFare: selectedDest?.suggested_fare ?? null,
          actualFare: Number(actualFare),
          paymentMethod,
          bookingSource,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save ride.");
      setRides((prev) => [data.ride, ...prev]);
      setActualFare("");
      setCustomLabel("");
      setSelectedDestId("");
      setNotes("");
      setRideMsg({ type: "ok", text: "Ride recorded." });
    } catch (err) {
      setRideMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Error saving ride.",
      });
    } finally {
      setSavingRide(false);
    }
  };

  const handleSaveEod = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEod(true);
    setEodMsg(null);
    try {
      const res = await fetch("/api/admin/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_eod",
          adjustmentDate: todayIST,
          totalRides: Number(eodRides),
          totalCash: Number(eodCash),
          totalUpi: Number(eodUpi),
          notes: eodNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Validation error.");
      setEodMsg({
        type: "ok",
        text: `End-of-day saved. Added unrecorded delta: ${data.adjustment.unrecorded_rides_delta} rides, ₹${data.adjustment.unrecorded_cash_delta} Cash, ₹${data.adjustment.unrecorded_upi_delta} UPI.`,
      });
    } catch (err) {
      setEodMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save end-of-day.",
      });
    } finally {
      setSavingEod(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switch */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("add")}
          className={cn(
            "h-11 rounded-lg px-4 text-sm font-semibold cursor-pointer",
            tab === "add"
              ? "bg-[#FFC928] text-[#171717]"
              : "bg-white border border-[#E5E7EB] text-[#667085]"
          )}
        >
          Quick Add Ride
        </button>
        <button
          type="button"
          onClick={() => setTab("eod")}
          className={cn(
            "h-11 rounded-lg px-4 text-sm font-semibold cursor-pointer",
            tab === "eod"
              ? "bg-[#FFC928] text-[#171717]"
              : "bg-white border border-[#E5E7EB] text-[#667085]"
          )}
        >
          End-of-Day Entry
        </button>
      </div>

      {tab === "add" ? (
        <form
          onSubmit={handleAddRide}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#171717]">
            Record Completed Ride (Safely Parked)
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Saved Destination (Optional)
              </label>
              <select
                value={selectedDestId}
                onChange={(e) => handleSelectDest(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="">Custom / Local Ride</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.road_distance_km} km
                    {d.suggested_fare ? ` · Est. ₹${d.suggested_fare}` : ""})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Destination / Ride Label *
              </label>
              <input
                type="text"
                required
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="e.g. Deralakatte or Local Ride"
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Actual Fare Received (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="1"
                value={actualFare}
                onChange={(e) => setActualFare(e.target.value)}
                placeholder="e.g. 200"
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-base font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["cash", "upi"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={cn(
                      "h-12 rounded-lg border text-sm font-semibold uppercase cursor-pointer",
                      paymentMethod === m
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#E5E7EB] bg-white text-[#171717]"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Booking Source
              </label>
              <select
                value={bookingSource}
                onChange={(e) => setBookingSource(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="roadside">Roadside</option>
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="website">Website</option>
                <option value="regular">Regular Customer</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Ride Date
              </label>
              <input
                type="date"
                value={rideDate}
                onChange={(e) => setRideDate(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes"
            className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />

          {rideMsg && (
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border p-3 text-xs",
                rideMsg.type === "ok"
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                  : "border-red-200 bg-red-50 text-red-700"
              )}
            >
              {rideMsg.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span>{rideMsg.text}</span>
            </div>
          )}

          <Button type="submit" variant="brand" size="lg" disabled={savingRide}>
            {savingRide ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>Save Ride</span>
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleSaveEod}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#171717]">
            End-of-Day Reconciliation ({todayIST})
          </h2>

          <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-3.5 text-xs text-[#667085]">
            Already recorded today as individual rides:{" "}
            <strong className="text-[#171717]">
              {todayRecorded.count} rides · {formatINR(todayRecorded.cash)} Cash ·{" "}
              {formatINR(todayRecorded.upi)} UPI
            </strong>
            . Enter your full-day totals below—only the unrecorded difference will be stored to prevent duplicate counting.
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Total Daily Rides
              </label>
              <input
                type="number"
                min={todayRecorded.count}
                value={eodRides}
                onChange={(e) => setEodRides(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-base font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Total Cash Earnings (₹)
              </label>
              <input
                type="number"
                min={todayRecorded.cash}
                value={eodCash}
                onChange={(e) => setEodCash(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-base font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Total UPI Earnings (₹)
              </label>
              <input
                type="number"
                min={todayRecorded.upi}
                value={eodUpi}
                onChange={(e) => setEodUpi(e.target.value)}
                className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3 text-base font-bold"
              />
            </div>
          </div>

          <input
            type="text"
            value={eodNotes}
            onChange={(e) => setEodNotes(e.target.value)}
            placeholder="Optional end-of-day notes"
            className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />

          {eodMsg && (
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border p-3 text-xs",
                eodMsg.type === "ok"
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                  : "border-red-200 bg-red-50 text-red-700"
              )}
            >
              <span>{eodMsg.text}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" disabled={savingEod}>
            {savingEod && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Save End-of-Day Totals</span>
          </Button>
        </form>
      )}

      {/* Recorded Rides History */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] px-5 py-3.5 text-sm font-bold text-[#171717]">
          Recorded Rides ({rides.length})
        </div>
        {rides.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#667085]">
            No rides recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {rides.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                <div>
                  <div className="font-semibold text-[#171717]">
                    {r.destination_name_snapshot}
                  </div>
                  <div className="text-xs text-[#667085]">
                    {r.ride_date} · {r.payment_method.toUpperCase()} · {r.booking_source}
                    {r.distance_km_snapshot ? ` · ${r.distance_km_snapshot} km` : ""}
                  </div>
                </div>
                <span className="font-bold text-[#171717]">
                  {formatINR(r.actual_fare)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
