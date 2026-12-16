"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

interface RideRow {
  ride_date: string;
  destination_name_snapshot: string;
  actual_fare: number;
  payment_method: string;
  booking_source: string;
}

interface AdjRow {
  adjustment_date: string;
  unrecorded_rides_delta: number;
  unrecorded_cash_delta: number;
  unrecorded_upi_delta: number;
}

interface ExpRow {
  expense_date: string;
  category: string;
  amount: number;
}

export function ReportsClient({
  rides,
  adjustments,
  expenses,
}: {
  rides: RideRow[];
  adjustments: AdjRow[];
  expenses: ExpRow[];
}) {
  const [range, setRange] = useState<"daily" | "weekly" | "monthly" | "all">("monthly");

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoffDays = range === "daily" ? 1 : range === "weekly" ? 7 : range === "monthly" ? 30 : 3650;
    const cutoffStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(now - (cutoffDays - 1) * 86400_000));

    const rList = rides.filter((r) => r.ride_date >= cutoffStr);
    const aList = adjustments.filter((a) => a.adjustment_date >= cutoffStr);
    const eList = expenses.filter((e) => e.expense_date >= cutoffStr);

    let cash = 0;
    let upi = 0;
    let rideCount = rList.length;
    const sources: Record<string, number> = {};
    const destCounts: Record<string, number> = {};

    for (const r of rList) {
      if (r.payment_method === "upi") upi += Number(r.actual_fare);
      else cash += Number(r.actual_fare);
      sources[r.booking_source] = (sources[r.booking_source] ?? 0) + 1;
      destCounts[r.destination_name_snapshot] = (destCounts[r.destination_name_snapshot] ?? 0) + 1;
    }

    for (const a of aList) {
      cash += Number(a.unrecorded_cash_delta);
      upi += Number(a.unrecorded_upi_delta);
      rideCount += Number(a.unrecorded_rides_delta);
    }

    const totalExp = eList.reduce((s, e) => s + Number(e.amount), 0);
    const totalEarnings = cash + upi;

    return {
      rideCount,
      cash,
      upi,
      totalEarnings,
      totalExp,
      surplus: totalEarnings - totalExp,
      sources,
      topDestinations: Object.entries(destCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
      rList,
    };
  }, [rides, adjustments, expenses, range]);

  const handleExportCsv = () => {
    const rows = [
      ["Date", "Destination", "Fare (INR)", "Payment Method", "Source"],
      ...filtered.rList.map((r) => [
        r.ride_date,
        `"${r.destination_name_snapshot.replace(/"/g, '""')}"`,
        String(r.actual_fare),
        r.payment_method,
        r.booking_source,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `namma-auto-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["daily", "weekly", "monthly", "all"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`h-10 rounded-lg border px-3.5 text-xs font-semibold capitalize cursor-pointer ${
                range === r
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E5E7EB] bg-white text-[#171717]"
              }`}
            >
              {r === "all" ? "All Time" : r}
            </button>
          ))}
        </div>

        <Button type="button" variant="brand" onClick={handleExportCsv}>
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs text-[#667085]">Recorded Rides</div>
          <div className="mt-1 text-2xl font-bold">{filtered.rideCount}</div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs text-[#667085]">Total Earnings</div>
          <div className="mt-1 text-2xl font-bold">{formatINR(filtered.totalEarnings)}</div>
          <div className="text-[11px] text-[#667085]">
            Cash {formatINR(filtered.cash)} · UPI {formatINR(filtered.upi)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs text-[#667085]">Recorded Expenses</div>
          <div className="mt-1 text-2xl font-bold">{formatINR(filtered.totalExp)}</div>
        </div>
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
          <div className="text-xs text-[#15803D]">Operating Surplus</div>
          <div className="mt-1 text-2xl font-bold text-[#15803D]">
            {formatINR(filtered.surplus)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="text-sm font-bold text-[#171717] mb-3">Booking Sources</h2>
          {Object.keys(filtered.sources).length === 0 ? (
            <p className="text-xs text-[#667085]">No individual ride records in this range.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {Object.entries(filtered.sources).map(([src, count]) => (
                <div key={src} className="flex justify-between capitalize">
                  <span className="text-[#667085]">{src}</span>
                  <span className="font-semibold text-[#171717]">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="text-sm font-bold text-[#171717] mb-3">Frequent Destinations</h2>
          {filtered.topDestinations.length === 0 ? (
            <p className="text-xs text-[#667085]">No destination-level data in this range.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {filtered.topDestinations.map(([name, count]) => (
                <div key={name} className="flex justify-between">
                  <span className="text-[#667085]">{name}</span>
                  <span className="font-semibold text-[#171717]">{count} rides</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
