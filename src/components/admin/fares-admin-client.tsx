"use client";

import React, { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateEstimatedFare, type RoundingRule } from "@/lib/fare-engine";
import { formatINR, formatTimeIST } from "@/lib/utils";
import type { FareSettings } from "@/types/database";

export function FaresAdminClient({
  initialSettings,
  history,
}: {
  initialSettings: FareSettings | null;
  history: Array<{
    id: string;
    minimum_fare: number;
    minimum_fare_distance_km: number;
    per_km_rate: number;
    rounding_rule: string;
    note: string | null;
    changed_at: string;
  }>;
}) {
  const [minFare, setMinFare] = useState(String(initialSettings?.minimum_fare ?? 40));
  const [minDist, setMinDist] = useState(
    String(initialSettings?.minimum_fare_distance_km ?? 1.5)
  );
  const [perKm, setPerKm] = useState(String(initialSettings?.per_km_rate ?? 20));
  const [waitFree, setWaitFree] = useState(
    String(initialSettings?.waiting_free_minutes ?? 15)
  );
  const [waitRate, setWaitRate] = useState(
    String(initialSettings?.waiting_charge_per_min ?? 2)
  );
  const [stopCharge, setStopCharge] = useState(
    String(initialSettings?.additional_stop_charge ?? 0)
  );
  const [rounding, setRounding] = useState<RoundingRule>(
    initialSettings?.rounding_rule ?? "nearest_5"
  );
  const [note, setNote] = useState("");
  const [previewKm, setPreviewKm] = useState("10");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const previewResult = calculateEstimatedFare({
    distanceKm: Number(previewKm) || 0,
    pricingMethod: "distance",
    settings: {
      minimumFare: Number(minFare) || 0,
      minimumFareDistanceKm: Number(minDist) || 0,
      perKmRate: Number(perKm) || 0,
      roundingRule: rounding,
    },
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/rides-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_fares",
          id: initialSettings?.id,
          minimum_fare: Number(minFare),
          minimum_fare_distance_km: Number(minDist),
          per_km_rate: Number(perKm),
          waiting_free_minutes: Number(waitFree),
          waiting_charge_per_min: Number(waitRate),
          additional_stop_charge: Number(stopCharge),
          rounding_rule: rounding,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update fares.");
      setNote("");
      setMsg("Fare settings updated across Destinations and Fare Calculator.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving fares.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-[#171717]">
          Centralized Fare Configuration
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Minimum Fare (₹)
            </label>
            <input
              type="number"
              min={0}
              step="1"
              value={minFare}
              onChange={(e) => setMinFare(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Minimum Fare Distance (km)
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={minDist}
              onChange={(e) => setMinDist(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Additional Per-Km Rate (₹)
            </label>
            <input
              type="number"
              min={0}
              step="1"
              value={perKm}
              onChange={(e) => setPerKm(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Free Waiting Duration (min)
            </label>
            <input
              type="number"
              min={0}
              value={waitFree}
              onChange={(e) => setWaitFree(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Waiting Rate (₹ / min)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={waitRate}
              onChange={(e) => setWaitRate(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Additional Stop Charge (₹)
            </label>
            <input
              type="number"
              min={0}
              value={stopCharge}
              onChange={(e) => setStopCharge(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Fare Rounding Rule
            </label>
            <select
              value={rounding}
              onChange={(e) => setRounding(e.target.value as RoundingRule)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            >
              <option value="nearest_5">Nearest ₹5</option>
              <option value="nearest_10">Nearest ₹10</option>
              <option value="ceil_5">Round Up to ₹5</option>
              <option value="exact">Exact</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[#667085]">
              Reason / Note for History (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Revised fuel rate"
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
        </div>

        {/* Live Fare Preview */}
        <div className="rounded-lg border border-[#FDE68A] bg-[#FFFDF5] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span>Preview for</span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={previewKm}
              onChange={(e) => setPreviewKm(e.target.value)}
              className="h-9 w-20 rounded-md border border-[#E5E7EB] bg-white px-2 text-center font-bold"
            />
            <span>km distance-based route:</span>
          </div>
          <div className="text-xl font-bold text-[#171717]">
            {formatINR(previewResult.estimatedFare)}
          </div>
        </div>

        {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}

        <Button type="submit" variant="brand" size="lg" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save &amp; Update Fares</span>
        </Button>
      </form>

      {/* Fare Change History */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] px-5 py-3.5 text-sm font-bold">
          Fare Change History
        </div>
        {history.length === 0 ? (
          <div className="p-6 text-xs text-[#667085]">No fare changes logged yet.</div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {history.map((h) => (
              <div key={h.id} className="flex flex-wrap justify-between gap-2 px-5 py-3 text-xs">
                <div>
                  <span className="font-semibold text-[#171717]">
                    Min ₹{h.minimum_fare} ({h.minimum_fare_distance_km} km) · ₹{h.per_km_rate}/km
                  </span>
                  {h.note && <span className="text-[#667085]"> · {h.note}</span>}
                </div>
                <span className="text-[#667085]">{formatTimeIST(h.changed_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
