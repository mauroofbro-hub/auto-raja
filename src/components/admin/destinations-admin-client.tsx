"use client";

import React, { useState } from "react";
import { Archive, Eye, EyeOff, Loader2, Pencil, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Destination, DestinationCategory } from "@/types/database";

export function DestinationsAdminClient({
  initialDestinations,
  initialCategories,
}: {
  initialDestinations: Destination[];
  initialCategories: DestinationCategory[];
}) {
  const [destinations, setDestinations] = useState<Destination[]>(initialDestinations);
  const [categories, setCategories] = useState<DestinationCategory[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameKn, setNameKn] = useState("");
  const [altNames, setAltNames] = useState("");
  const [startingLoc, setStartingLoc] = useState("Mudipu");
  const [categoryId, setCategoryId] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [pricingMethod, setPricingMethod] = useState<"distance" | "fixed">("distance");
  const [fixedFare, setFixedFare] = useState("");
  const [landmark, setLandmark] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Category quick add
  const [catName, setCatName] = useState("");
  const [catNameKn, setCatNameKn] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setNameKn("");
    setAltNames("");
    setStartingLoc("Mudipu");
    setCategoryId("");
    setDistanceKm("");
    setPricingMethod("distance");
    setFixedFare("");
    setLandmark("");
    setImageUrl("");
    setIsFeatured(false);
  };

  const handleEdit = (d: Destination) => {
    setEditingId(d.id);
    setName(d.name);
    setNameKn(d.name_kn ?? "");
    setAltNames((d.alternate_names ?? []).join(", "));
    setStartingLoc(d.starting_location);
    setCategoryId(d.category_id ?? "");
    setDistanceKm(String(d.road_distance_km));
    setPricingMethod(d.pricing_method);
    setFixedFare(d.fixed_fare !== null ? String(d.fixed_fare) : "");
    setLandmark(d.landmark ?? "");
    setImageUrl(d.image_url ?? "");
    setIsFeatured(d.is_featured);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/rides-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_destination",
          id: editingId,
          name,
          name_kn: nameKn,
          alternate_names: altNames,
          starting_location: startingLoc,
          category_id: categoryId || null,
          road_distance_km: Number(distanceKm),
          pricing_method: pricingMethod,
          fixed_fare: pricingMethod === "fixed" ? Number(fixedFare) : null,
          landmark,
          image_url: imageUrl,
          is_featured: isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save.");
      if (editingId) {
        setDestinations((prev) =>
          prev.map((d) => (d.id === editingId ? data.destination : d))
        );
      } else {
        setDestinations((prev) => [data.destination, ...prev]);
      }
      resetForm();
      setMsg("Destination saved and published.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving destination.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (
    id: string,
    updates: { is_active?: boolean; is_archived?: boolean }
  ) => {
    const res = await fetch("/api/admin/rides-config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_destination", id, ...updates }),
    });
    if (res.ok) {
      setDestinations((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
      );
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/rides-config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_category",
        name: catName,
        name_kn: catNameKn,
      }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories((prev) => [...prev, data.category]);
      setCatName("");
      setCatNameKn("");
    }
  };

  const filtered = destinations.filter((d) => {
    if (!showArchived && d.is_archived) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      (d.name_kn?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-6">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#171717]">
            {editingId ? "Edit Destination" : "Add New Destination"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[#667085] underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Destination Name (English) *"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="text"
            value={nameKn}
            onChange={(e) => setNameKn(e.target.value)}
            placeholder="Kannada Name (ಕನ್ನಡ)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={startingLoc}
            onChange={(e) => setStartingLoc(e.target.value)}
            placeholder="Starting Location (Mudipu)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="number"
            required
            min={0}
            step="0.1"
            value={distanceKm}
            onChange={(e) => setDistanceKm(e.target.value)}
            placeholder="Road Distance (km) *"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <select
            value={pricingMethod}
            onChange={(e) =>
              setPricingMethod(e.target.value as "distance" | "fixed")
            }
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          >
            <option value="distance">Distance-Based Estimate</option>
            <option value="fixed">Fixed Destination Fare</option>
          </select>

          {pricingMethod === "fixed" && (
            <input
              type="number"
              required
              min={0}
              value={fixedFare}
              onChange={(e) => setFixedFare(e.target.value)}
              placeholder="Fixed Fare (₹) *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm font-bold"
            />
          )}

          <input
            type="text"
            value={altNames}
            onChange={(e) => setAltNames(e.target.value)}
            placeholder="Alternate names (comma separated)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder="Landmark (optional)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Photo URL from Media Library (optional)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4"
          />
          <span>Feature on Homepage &amp; Popular Routes</span>
        </label>

        {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}

        <div>
          <Button type="submit" variant="brand" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? "Update Destination" : "Add Destination"}</span>
          </Button>
        </div>
      </form>

      {/* Quick Add Category */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-wrap items-center gap-3"
      >
        <span className="text-xs font-bold uppercase text-[#667085]">
          Add Category:
        </span>
        <input
          type="text"
          required
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          placeholder="English name"
          className="h-10 rounded-lg border border-[#E5E7EB] px-3 text-xs sm:text-sm"
        />
        <input
          type="text"
          required
          value={catNameKn}
          onChange={(e) => setCatNameKn(e.target.value)}
          placeholder="Kannada name"
          className="h-10 rounded-lg border border-[#E5E7EB] px-3 text-xs sm:text-sm"
        />
        <Button type="submit" variant="outline" size="sm">
          Add Category
        </Button>
      </form>

      {/* Destinations Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search destinations..."
            className="h-10 w-60 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#667085] cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Show Archived</span>
          </label>
        </div>

        <div className="divide-y divide-[#E5E7EB]">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#171717]">{d.name}</span>
                  {d.is_featured && (
                    <span className="rounded-full bg-[#FFF8DF] border border-[#FFC928]/60 px-2 py-0.5 text-[10px] font-semibold">
                      Featured
                    </span>
                  )}
                  {!d.is_active && (
                    <span className="rounded-full bg-[#F6F7F8] px-2 py-0.5 text-[10px] text-[#667085]">
                      Hidden
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#667085]">
                  {d.starting_location} · {d.road_distance_km} km ·{" "}
                  {d.pricing_method === "fixed"
                    ? `Fixed ₹${d.fixed_fare}`
                    : "Distance-based"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(d)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 text-xs font-medium cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(d.id, { is_active: !d.is_active })}
                  className={cn(
                    "inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium cursor-pointer",
                    d.is_active
                      ? "border-[#E5E7EB] text-[#667085]"
                      : "border-[#BBF7D0] text-[#15803D]"
                  )}
                >
                  {d.is_active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{d.is_active ? "Hide" : "Show"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(d.id, { is_archived: !d.is_archived })}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 text-xs text-[#667085] cursor-pointer"
                >
                  {d.is_archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                  <span>{d.is_archived ? "Restore" : "Archive"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
