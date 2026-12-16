"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Car,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { cn, formatINR, formatTimeIST } from "@/lib/utils";
import type { DriverAvailability } from "@/types/database";

interface DayBar {
  date: string;
  label: string;
  earnings: number;
}

interface RecentRide {
  id: string;
  ride_date: string;
  ride_time: string;
  destination_name_snapshot: string;
  actual_fare: number;
  payment_method: string;
  booking_source: string;
}

interface DashboardOverviewProps {
  todayEarnings: number;
  todayRidesCount: number;
  todayExpenses: number;
  todayNet: number;
  pendingBookingsCount: number;
  initialAvailability: {
    status: DriverAvailability;
    updated_at: string;
  };
  sevenDayChart: DayBar[];
  recentRides: RecentRide[];
}

export function DashboardOverviewClient({
  todayEarnings,
  todayRidesCount,
  todayExpenses,
  todayNet,
  pendingBookingsCount,
  initialAvailability,
  sevenDayChart,
  recentRides,
}: DashboardOverviewProps) {
  const [availability, setAvailability] = useState<DriverAvailability>(
    initialAvailability.status
  );
  const [updatedAt, setUpdatedAt] = useState(initialAvailability.updated_at);
  const [savingAvail, setSavingAvail] = useState(false);

  const handleAvailabilityChange = async (next: DriverAvailability) => {
    setSavingAvail(true);
    try {
      const res = await fetch("/api/admin/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        const data = await res.json();
        setAvailability(next);
        setUpdatedAt(data.updated_at);
      }
    } finally {
      setSavingAvail(false);
    }
  };

  const maxChartVal = Math.max(...sevenDayChart.map((d) => d.earnings), 1);

  return (
    <div className="space-y-6">
      {/* Availability Switch */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#171717]">
              Driver Availability
            </h2>
            {savingAvail && <Loader2 className="h-4 w-4 animate-spin text-[#667085]" />}
          </div>
          <p className="text-xs text-[#667085] mt-0.5">
            Last updated: {updatedAt ? formatTimeIST(updatedAt) : "Not updated"}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "available", label: "Available", active: "bg-[#15803D] text-white border-[#15803D]" },
              { id: "on_ride", label: "On a Ride", active: "bg-[#FFC928] text-[#171717] border-[#E6B21A]" },
              { id: "offline", label: "Offline", active: "bg-[#171717] text-white border-[#171717]" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={savingAvail}
              onClick={() => handleAvailabilityChange(opt.id)}
              className={cn(
                "h-11 rounded-lg border px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
                availability === opt.id
                  ? opt.active
                  : "border-[#E5E7EB] bg-[#F6F7F8] text-[#171717] hover:bg-[#E5E7EB]/60"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Today's Real Recorded KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs font-medium text-[#667085]">Today&apos;s Earnings</div>
          <div className="mt-1 text-2xl font-bold text-[#171717]">
            {formatINR(todayEarnings)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs font-medium text-[#667085]">Completed Rides</div>
          <div className="mt-1 text-2xl font-bold text-[#171717]">
            {todayRidesCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs font-medium text-[#667085]">Today&apos;s Expenses</div>
          <div className="mt-1 text-2xl font-bold text-[#171717]">
            {formatINR(todayExpenses)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs font-medium text-[#667085]">Net Operating Surplus</div>
          <div className="mt-1 text-2xl font-bold text-[#15803D]">
            {formatINR(todayNet)}
          </div>
        </div>
        <Link
          href="/admin/bookings"
          className="col-span-2 lg:col-span-1 rounded-xl border border-[#FDE68A] bg-[#FFFDF5] p-4 hover:border-[#FFC928] transition-colors"
        >
          <div className="text-xs font-medium text-[#667085]">Pending Bookings</div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-2xl font-bold text-[#171717]">
              {pendingBookingsCount}
            </span>
            <CalendarCheck className="h-5 w-5 text-[#B45309]" />
          </div>
        </Link>
      </div>

      {/* 6 Prominent Quick Actions */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#667085] mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { href: "/admin/rides?tab=add", label: "Add Ride", icon: Plus, highlight: true },
            { href: "/admin/finances?tab=expense", label: "Add Expense", icon: Receipt },
            { href: "/admin/rides?tab=eod", label: "Record Daily Earnings", icon: TrendingUp },
            { href: "/admin/settings", label: "Change Availability", icon: Car },
            { href: "/admin/fares", label: "Update Fare", icon: IndianRupee },
            { href: "/admin/destinations?action=add", label: "Add Destination", icon: MapPin },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className={cn(
                  "flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center text-xs sm:text-sm font-semibold transition-colors",
                  action.highlight
                    ? "border-[#E6B21A] bg-[#FFC928] text-[#171717] hover:bg-[#F0B814]"
                    : "border-[#E5E7EB] bg-white text-[#171717] hover:bg-[#F6F7F8]"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 7-Day Earnings Chart + Recent Rides */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="text-base font-bold text-[#171717] mb-4">
            7-Day Recorded Earnings
          </h2>
          {sevenDayChart.every((d) => d.earnings === 0) ? (
            <div className="py-12 text-center text-sm text-[#667085]">
              No recorded earnings in the last 7 days. Record a ride or end-of-day summary to see your chart.
            </div>
          ) : (
            <div className="flex h-48 items-end gap-2 sm:gap-4 pt-4">
              {sevenDayChart.map((day) => {
                const heightPct = Math.round((day.earnings / maxChartVal) * 100);
                return (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#171717]">
                      {day.earnings > 0 ? `₹${day.earnings}` : ""}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-md bg-[#FFC928] transition-all"
                        style={{ height: `${Math.max(heightPct, day.earnings > 0 ? 8 : 2)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#667085]">{day.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#171717]">
              Recent Rides
            </h2>
            <Link
              href="/admin/rides"
              className="text-xs font-semibold text-[#171717] hover:underline"
            >
              View All
            </Link>
          </div>
          {recentRides.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#667085]">
              No rides recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {recentRides.map((ride) => (
                <div key={ride.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#171717]">
                      {ride.destination_name_snapshot}
                    </div>
                    <div className="text-xs text-[#667085]">
                      {ride.ride_date} · {ride.payment_method.toUpperCase()} · {ride.booking_source}
                    </div>
                  </div>
                  <span className="font-bold text-[#171717]">
                    {formatINR(ride.actual_fare)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
