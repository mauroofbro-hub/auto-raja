"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Loader2, Plus, Save, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CustomerReview, ServiceItem, WebsiteContent } from "@/types/database";

interface MediaChoice {
  id: string;
  title: string;
  public_url: string;
  category: string;
}

export function CmsAdminClient({
  initialContent,
  initialServices,
  initialReviews,
  mediaItems,
}: {
  initialContent: WebsiteContent | null;
  initialServices: ServiceItem[];
  initialReviews: CustomerReview[];
  mediaItems: MediaChoice[];
}) {
  const [tab, setTab] = useState<"content" | "services" | "reviews">("content");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Website Content State
  const [heroHeading, setHeroHeading] = useState(
    initialContent?.hero_heading ?? "Your Local Ride, Made Simple."
  );
  const [heroHeadingKn, setHeroHeadingKn] = useState(
    initialContent?.hero_heading_kn ?? ""
  );
  const [heroSubheading, setHeroSubheading] = useState(
    initialContent?.hero_subheading ?? ""
  );
  const [heroSubheadingKn, setHeroSubheadingKn] = useState(
    initialContent?.hero_subheading_kn ?? ""
  );
  const [aboutHeading, setAboutHeading] = useState(
    initialContent?.about_heading ?? "Our Story"
  );
  const [aboutBody, setAboutBody] = useState(initialContent?.about_body ?? "");
  const [aboutBodyKn, setAboutBodyKn] = useState(
    initialContent?.about_body_kn ?? ""
  );
  const [aboutHeroImg, setAboutHeroImg] = useState(
    initialContent?.about_hero_image_url ?? ""
  );
  const [aboutStoryImg, setAboutStoryImg] = useState(
    initialContent?.about_story_image_url ?? ""
  );

  // Services State
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [srvTitle, setSrvTitle] = useState("");
  const [srvTitleKn, setSrvTitleKn] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvDescKn, setSrvDescKn] = useState("");
  const [srvIcon, setSrvIcon] = useState("car");

  // Reviews State
  const [reviews, setReviews] = useState<CustomerReview[]>(initialReviews);
  const [revName, setRevName] = useState("");
  const [revArea, setRevArea] = useState("");
  const [revRating, setRevRating] = useState("5");
  const [revComment, setRevComment] = useState("");

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_website_content",
          id: initialContent?.id,
          hero_heading: heroHeading,
          hero_heading_kn: heroHeadingKn,
          hero_subheading: heroSubheading,
          hero_subheading_kn: heroSubheadingKn,
          about_heading: aboutHeading,
          about_body: aboutBody,
          about_body_kn: aboutBodyKn,
          about_hero_image_url: aboutHeroImg || null,
          about_story_image_url: aboutStoryImg || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save.");
      setMsg("Website content saved and published.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving content.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_service",
          title: srvTitle,
          title_kn: srvTitleKn || srvTitle,
          description: srvDesc,
          description_kn: srvDescKn || srvDesc,
          icon_name: srvIcon,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.service) {
        setServices((prev) => [...prev, data.service]);
        setSrvTitle("");
        setSrvTitleKn("");
        setSrvDesc("");
        setSrvDescKn("");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleService = async (srv: ServiceItem) => {
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_service",
        ...srv,
        is_active: !srv.is_active,
      }),
    });
    if (res.ok) {
      setServices((prev) =>
        prev.map((s) => (s.id === srv.id ? { ...s, is_active: !s.is_active } : s))
      );
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_review",
          customer_name: revName,
          area: revArea,
          rating: Number(revRating),
          comment: revComment,
          is_approved: true,
          is_visible: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setRevName("");
        setRevArea("");
        setRevComment("");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleReviewVisibility = async (rev: CustomerReview) => {
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_review",
        ...rev,
        is_visible: !rev.is_visible,
        is_approved: true,
      }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === rev.id ? { ...r, is_visible: !r.is_visible } : r))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "content", label: "Pages & Hero Content" },
            { id: "services", label: "Services" },
            { id: "reviews", label: "Customer Reviews" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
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

      {tab === "content" && (
        <form
          onSubmit={handleSaveContent}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#171717]">
            Homepage &amp; About Us Content
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Homepage Hero Heading (English)
              </label>
              <input
                type="text"
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Homepage Hero Heading (Kannada)
              </label>
              <input
                type="text"
                value={heroHeadingKn}
                onChange={(e) => setHeroHeadingKn(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Homepage Subheading (English)
              </label>
              <textarea
                rows={2}
                value={heroSubheading}
                onChange={(e) => setHeroSubheading(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Homepage Subheading (Kannada)
              </label>
              <textarea
                rows={2}
                value={heroSubheadingKn}
                onChange={(e) => setHeroSubheadingKn(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                About Us Hero Image (from Media Library)
              </label>
              <select
                value={aboutHeroImg}
                onChange={(e) => setAboutHeroImg(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="">Default / None</option>
                {mediaItems.map((m) => (
                  <option key={m.id} value={m.public_url}>
                    {m.title} ({m.category})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Our Story Image (from Media Library)
              </label>
              <select
                value={aboutStoryImg}
                onChange={(e) => setAboutStoryImg(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="">Default Auto Photo</option>
                {mediaItems.map((m) => (
                  <option key={m.id} value={m.public_url}>
                    {m.title} ({m.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Our Story Heading
              </label>
              <input
                type="text"
                value={aboutHeading}
                onChange={(e) => setAboutHeading(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Our Story (English)
              </label>
              <textarea
                rows={4}
                value={aboutBody}
                onChange={(e) => setAboutBody(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#667085]">
                Our Story (Kannada)
              </label>
              <textarea
                rows={4}
                value={aboutBodyKn}
                onChange={(e) => setAboutBodyKn(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
          </div>

          {msg && <p className="text-xs font-medium text-[#15803D]">{msg}</p>}

          <Button type="submit" variant="brand" size="lg" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save &amp; Publish Content</span>
          </Button>
        </form>
      )}

      {tab === "services" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddService}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
          >
            <h2 className="text-base font-bold">Add Service</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={srvTitle}
                onChange={(e) => setSrvTitle(e.target.value)}
                placeholder="Service Title (English) *"
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <input
                type="text"
                value={srvTitleKn}
                onChange={(e) => setSrvTitleKn(e.target.value)}
                placeholder="Service Title (Kannada)"
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <input
                type="text"
                required
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                placeholder="Description (English) *"
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <select
                value={srvIcon}
                onChange={(e) => setSrvIcon(e.target.value)}
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="car">Car / Auto</option>
                <option value="heart-pulse">Hospital</option>
                <option value="graduation-cap">College</option>
                <option value="calendar-clock">Advance</option>
                <option value="train-front">Station</option>
                <option value="route">Long Distance</option>
              </select>
            </div>
            <Button type="submit" variant="brand" disabled={saving}>
              <Plus className="h-4 w-4" />
              <span>Add Service</span>
            </Button>
          </form>

          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
            {services.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                <div>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-xs text-[#667085]">{s.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleService(s)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E7EB] px-3 text-xs font-medium cursor-pointer"
                >
                  {s.is_active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{s.is_active ? "Hide" : "Show"}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddReview}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
          >
            <h2 className="text-base font-bold">Add Genuine Passenger Feedback</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Customer Display Name *"
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <input
                type="text"
                value={revArea}
                onChange={(e) => setRevArea(e.target.value)}
                placeholder="Area (e.g. Mudipu)"
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(e.target.value)}
                className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Genuine review text *"
              className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
            />
            <Button type="submit" variant="brand" disabled={saving}>
              <Plus className="h-4 w-4" />
              <span>Save &amp; Approve Review</span>
            </Button>
          </form>

          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
            {reviews.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#667085]">
                No genuine reviews added yet. Public review sections remain hidden until an approved review is visible.
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{r.customer_name}</span>
                      <span className="inline-flex items-center gap-0.5 text-xs text-[#FFC928]">
                        <Star className="h-3 w-3 fill-current" />
                        {r.rating}
                      </span>
                    </div>
                    <div className="text-xs text-[#667085]">{r.comment}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleReviewVisibility(r)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E7EB] px-3 text-xs font-medium cursor-pointer"
                  >
                    {r.is_visible ? "Hide" : "Show"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
