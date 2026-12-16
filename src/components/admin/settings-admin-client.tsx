"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BusinessSettings, DriverProfile, ServiceArea } from "@/types/database";

interface SeoRow {
  page_key: string;
  seo_title: string;
  meta_description: string;
  is_indexable: boolean;
}

interface MediaChoice {
  id: string;
  title: string;
  public_url: string;
  category: string;
}

export function SettingsAdminClient({
  initialBusiness,
  initialDriver,
  initialAreas,
  initialSeo,
  mediaItems,
}: {
  initialBusiness: BusinessSettings | null;
  initialDriver: DriverProfile | null;
  initialAreas: ServiceArea[];
  initialSeo: SeoRow[];
  mediaItems: MediaChoice[];
}) {
  const [tab, setTab] = useState<"driver" | "business" | "areas" | "seo">("driver");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Driver Profile
  const [drvName, setDrvName] = useState(initialDriver?.name ?? "");
  const [drvNameKn, setDrvNameKn] = useState(initialDriver?.name_kn ?? "");
  const [drvBio, setDrvBio] = useState(initialDriver?.bio ?? "");
  const [drvPhoto, setDrvPhoto] = useState(initialDriver?.photo_url ?? "");
  const [drvVehModel, setDrvVehModel] = useState(initialDriver?.vehicle_model ?? "");
  const [drvVehNum, setDrvVehNum] = useState(initialDriver?.vehicle_number ?? "");
  const [drvVehPhoto, setDrvVehPhoto] = useState(initialDriver?.vehicle_photo_url ?? "");
  const [drvExp, setDrvExp] = useState(initialDriver?.experience_text ?? "");
  const [drvLangs, setDrvLangs] = useState((initialDriver?.languages ?? []).join(", "));

  // Business Settings
  const [brandName, setBrandName] = useState(initialBusiness?.brand_name ?? "Namma Auto Mudipu");
  const [phone, setPhone] = useState(initialBusiness?.primary_phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initialBusiness?.whatsapp_number ?? "");
  const [hours, setHours] = useState(initialBusiness?.business_hours ?? "");
  const [mapsUrl, setMapsUrl] = useState(initialBusiness?.auto_stand_maps_url ?? "");
  const [publicUrl, setPublicUrl] = useState(initialBusiness?.public_website_url ?? "");
  const [disclaimer, setDisclaimer] = useState(initialBusiness?.fare_disclaimer ?? "");

  // Service Areas
  const [areas, setAreas] = useState<ServiceArea[]>(initialAreas);
  const [newArea, setNewArea] = useState("");
  const [newAreaKn, setNewAreaKn] = useState("");

  // SEO Settings
  const [seoKey, setSeoKey] = useState("home");
  const currentSeo = initialSeo.find((s) => s.page_key === seoKey);
  const [seoTitle, setSeoTitle] = useState(currentSeo?.seo_title ?? "");
  const [seoDesc, setSeoDesc] = useState(currentSeo?.meta_description ?? "");
  const [seoIndex, setSeoIndex] = useState(currentSeo?.is_indexable !== false);

  const handleSaveDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_driver_profile",
          id: initialDriver?.id,
          name: drvName,
          name_kn: drvNameKn || null,
          bio: drvBio || null,
          photo_url: drvPhoto || null,
          vehicle_model: drvVehModel || null,
          vehicle_number: drvVehNum || null,
          vehicle_photo_url: drvVehPhoto || null,
          experience_text: drvExp || null,
          languages: drvLangs
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error("Failed to save driver profile.");
      setMsg("Driver profile updated across Homepage, About, and Contact.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_business_settings",
          id: initialBusiness?.id,
          brand_name: brandName,
          primary_phone: phone,
          whatsapp_number: whatsapp,
          business_hours: hours || null,
          auto_stand_maps_url: mapsUrl || null,
          public_website_url: publicUrl || null,
          fare_disclaimer: disclaimer,
        }),
      });
      if (!res.ok) throw new Error("Failed to save business settings.");
      setMsg("Global business settings updated.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_service_area", name: newArea, name_kn: newAreaKn }),
    });
    const data = await res.json();
    if (res.ok && data.area) {
      setAreas((prev) => [...prev, data.area]);
      setNewArea("");
      setNewAreaKn("");
    }
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_seo",
        page_key: seoKey,
        seo_title: seoTitle,
        meta_description: seoDesc,
        is_indexable: seoIndex,
      }),
    });
    setSaving(false);
    if (res.ok) setMsg(`SEO settings saved for "${seoKey}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "driver", label: "Driver Profile" },
            { id: "business", label: "Business Settings" },
            { id: "areas", label: "Service Areas" },
            { id: "seo", label: "SEO Settings" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setMsg(null);
            }}
            className={`h-11 rounded-lg px-4 text-sm font-semibold cursor-pointer ${
              tab === t.id
                ? "bg-[#FFC928] text-[#171717]"
                : "bg-white border border-[#E5E7EB] text-[#667085]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "driver" && (
        <form
          onSubmit={handleSaveDriver}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={drvName}
              onChange={(e) => setDrvName(e.target.value)}
              placeholder="Driver Name *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={drvNameKn}
              onChange={(e) => setDrvNameKn(e.target.value)}
              placeholder="Driver Name (Kannada)"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <select
              value={drvPhoto}
              onChange={(e) => setDrvPhoto(e.target.value)}
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            >
              <option value="">Driver Profile Photo (Select from Media)</option>
              {mediaItems.map((m) => (
                <option key={m.id} value={m.public_url}>
                  {m.title}
                </option>
              ))}
            </select>
            <select
              value={drvVehPhoto}
              onChange={(e) => setDrvVehPhoto(e.target.value)}
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            >
              <option value="">Autorickshaw Photo (Select from Media)</option>
              {mediaItems.map((m) => (
                <option key={m.id} value={m.public_url}>
                  {m.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={drvVehModel}
              onChange={(e) => setDrvVehModel(e.target.value)}
              placeholder="Vehicle Model"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={drvVehNum}
              onChange={(e) => setDrvVehNum(e.target.value)}
              placeholder="Vehicle Number"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={drvExp}
              onChange={(e) => setDrvExp(e.target.value)}
              placeholder="Driving Experience (e.g. 5 Years — leave blank to hide)"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={drvLangs}
              onChange={(e) => setDrvLangs(e.target.value)}
              placeholder="Languages (e.g. Kannada, English, Tulu)"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <textarea
            rows={3}
            value={drvBio}
            onChange={(e) => setDrvBio(e.target.value)}
            placeholder="Short driver introduction"
            className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
          />
          {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}
          <Button type="submit" variant="brand" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Driver Profile</span>
          </Button>
        </form>
      )}

      {tab === "business" && (
        <form
          onSubmit={handleSaveBusiness}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Business Name *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Primary Call Number (e.g. +919888685848) *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp Number (e.g. 919888685848) *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="Working Hours (e.g. 6:00 AM – 10:00 PM)"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="url"
              value={publicUrl}
              onChange={(e) => setPublicUrl(e.target.value)}
              placeholder="Production Website URL (for QR code)"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="Verified Auto Stand Google Maps URL"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            placeholder="Fare Disclaimer"
            className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
          />
          {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}
          <Button type="submit" variant="brand" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Business Settings</span>
          </Button>
        </form>
      )}

      {tab === "areas" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddArea}
            className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-wrap gap-3"
          >
            <input
              type="text"
              required
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              placeholder="Area Name *"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <input
              type="text"
              value={newAreaKn}
              onChange={(e) => setNewAreaKn(e.target.value)}
              placeholder="Kannada Name"
              className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
            <Button type="submit" variant="brand">
              <Plus className="h-4 w-4" />
              <span>Add Service Area</span>
            </Button>
          </form>

          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
            {areas.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>
                  <strong>{a.name}</strong> {a.name_kn ? `(${a.name_kn})` : ""}
                </span>
                <span className="text-xs text-[#667085]">
                  {a.is_active ? "Active" : "Hidden"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "seo" && (
        <form
          onSubmit={handleSaveSeo}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <select
            value={seoKey}
            onChange={(e) => setSeoKey(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          >
            <option value="home">Homepage</option>
            <option value="destinations">Destinations Page</option>
            <option value="fare_calculator">Fare Calculator Page</option>
            <option value="services">Services Page</option>
            <option value="about">About Us Page</option>
            <option value="contact">Contact Us Page</option>
          </select>
          <div>
            <div className="flex justify-between text-xs text-[#667085] mb-1">
              <span>SEO Title</span>
              <span>{seoTitle.length} / 60</span>
            </div>
            <input
              type="text"
              required
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs text-[#667085] mb-1">
              <span>Meta Description</span>
              <span>{seoDesc.length} / 160</span>
            </div>
            <textarea
              rows={2}
              required
              value={seoDesc}
              onChange={(e) => setSeoDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={seoIndex}
              onChange={(e) => setSeoIndex(e.target.checked)}
            />
            <span>Allow search engines to index this page</span>
          </label>
          {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}
          <div>
            <Button type="submit" variant="brand" disabled={saving}>
              <Save className="h-4 w-4" />
              <span>Save SEO Settings</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
