"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Search,
  Phone,
  MessageCircle,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { AvailabilityBadge } from "@/components/ui/availability-badge";
import { Button } from "@/components/ui/button";
import { buildTelHref, buildWhatsAppUrl, cn, formatINR } from "@/lib/utils";
import type { DestinationWithFare } from "@/lib/data/public-data";
import type {
  AvailabilityStatusRecord,
  BusinessSettings,
  DriverProfile,
  WebsiteContent,
} from "@/types/database";

interface HeroSectionProps {
  business: BusinessSettings;
  driver: DriverProfile;
  availability: AvailabilityStatusRecord;
  content: WebsiteContent;
  destinations: DestinationWithFare[];
}

export function HeroSection({
  business,
  driver,
  availability,
  content,
  destinations,
}: HeroSectionProps) {
  const { lang, t } = useLanguage();
  const [pickup, setPickup] = useState(
    lang === "kn" && business.default_pickup_name_kn
      ? business.default_pickup_name_kn
      : business.default_pickup_name
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [checkedDestination, setCheckedDestination] =
    useState<DestinationWithFare | null>(null);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter((d) => {
      const enMatch = d.name.toLowerCase().includes(q);
      const knMatch = d.name_kn?.toLowerCase().includes(q) ?? false;
      const altMatch = d.alternate_names.some((alt) =>
        alt.toLowerCase().includes(q)
      );
      return enMatch || knMatch || altMatch;
    });
  }, [destinations, searchQuery]);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === selectedId) ?? null,
    [destinations, selectedId]
  );

  const handleSelectDestination = (dest: DestinationWithFare) => {
    setSelectedId(dest.id);
    setSearchQuery(lang === "kn" && dest.name_kn ? dest.name_kn : dest.name);
    setDropdownOpen(false);
    setCheckedDestination(dest);
  };

  const handleCheckFare = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDestination) {
      setCheckedDestination(selectedDestination);
      return;
    }
    if (filteredDestinations.length > 0) {
      handleSelectDestination(filteredDestinations[0]);
    }
  };

  const eyebrow =
    lang === "kn" && content.hero_eyebrow_kn
      ? content.hero_eyebrow_kn
      : content.hero_eyebrow;
  const heading =
    lang === "kn" && content.hero_heading_kn
      ? content.hero_heading_kn
      : content.hero_heading;
  const subheading =
    lang === "kn" && content.hero_subheading_kn
      ? content.hero_subheading_kn
      : content.hero_subheading;

  const vehiclePhoto = driver.vehicle_photo_url || "/images/auto-hero.jpg";

  return (
    <section className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Headline, Availability & Primary Fare Search */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#667085]">
                {eyebrow}
              </span>
              <AvailabilityBadge availability={availability} />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
                {heading}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#667085] sm:text-lg">
                {subheading}
              </p>
            </div>

            {/* Primary Fare Search Card */}
            <form
              onSubmit={handleCheckFare}
              className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* Pickup Location */}
                <div className="sm:col-span-5">
                  <label
                    htmlFor="hero-pickup"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#667085]"
                  >
                    {t.hero.pickupLabel}
                  </label>
                  <div className="relative flex items-center">
                    <MapPin className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#171717]" />
                    <input
                      id="hero-pickup"
                      type="text"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Searchable Destination Selector */}
                <div className="relative sm:col-span-7">
                  <label
                    htmlFor="hero-destination"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#667085]"
                  >
                    {t.hero.destinationLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Navigation className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#15803D]" />
                    <input
                      id="hero-destination"
                      type="text"
                      role="combobox"
                      aria-expanded={dropdownOpen}
                      aria-controls="destination-listbox"
                      autoComplete="off"
                      placeholder={t.hero.selectDestinationPlaceholder}
                      value={searchQuery}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSelectedId("");
                        setDropdownOpen(true);
                      }}
                      className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-10 text-sm font-medium text-[#171717] placeholder:text-[#667085] focus:border-[#171717] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Toggle destination list"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-md text-[#667085] hover:bg-[#F6F7F8] cursor-pointer"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Dropdown List */}
                  {dropdownOpen && (
                    <div
                      id="destination-listbox"
                      role="listbox"
                      className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg"
                    >
                      {filteredDestinations.length === 0 ? (
                        <div className="p-3 text-sm text-[#667085]">
                          {t.hero.noResults}
                        </div>
                      ) : (
                        filteredDestinations.map((dest) => {
                          const destName =
                            lang === "kn" && dest.name_kn
                              ? dest.name_kn
                              : dest.name;
                          return (
                            <button
                              key={dest.id}
                              type="button"
                              role="option"
                              aria-selected={selectedId === dest.id}
                              onClick={() => handleSelectDestination(dest)}
                              className={cn(
                                "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                                selectedId === dest.id
                                  ? "bg-[#FFC928]/25 font-semibold text-[#171717]"
                                  : "hover:bg-[#F6F7F8] text-[#171717]"
                              )}
                            >
                              <div>
                                <div className="font-medium">{destName}</div>
                                <div className="text-xs text-[#667085]">
                                  {dest.road_distance_km} km
                                </div>
                              </div>
                              <span className="font-semibold text-[#171717]">
                                {formatINR(dest.computed_fare)}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  type="submit"
                  variant="brand"
                  size="lg"
                  className="w-full sm:w-auto sm:min-w-[180px]"
                >
                  <Search className="h-4 w-4" />
                  <span>{t.hero.checkFare}</span>
                </Button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildTelHref(business.primary_phone)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>{t.hero.callDriver}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl({
                      whatsappNumber: business.whatsapp_number,
                      pickup,
                      destination:
                        checkedDestination?.name ||
                        searchQuery ||
                        "Local Ride",
                      distanceKm: checkedDestination?.road_distance_km,
                      estimatedFare: checkedDestination?.computed_fare,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 text-sm font-semibold text-white hover:bg-[#166534] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.hero.bookWhatsapp}</span>
                  </a>
                </div>
              </div>

              {/* Instant Fare Result Panel */}
              {checkedDestination && (
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-medium text-[#667085]">
                        {pickup} →{" "}
                        {lang === "kn" && checkedDestination.name_kn
                          ? checkedDestination.name_kn
                          : checkedDestination.name}
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-3">
                        <span className="text-2xl font-bold text-[#171717]">
                          {formatINR(checkedDestination.computed_fare)}
                        </span>
                        <span className="text-sm font-medium text-[#667085]">
                          ({checkedDestination.road_distance_km} km)
                        </span>
                      </div>
                    </div>

                    <span className="rounded-full border border-[#E5E7EB] bg-[#F6F7F8] px-3 py-1 text-xs font-medium text-[#171717]">
                      {checkedDestination.pricing_method === "fixed"
                        ? t.hero.fixedFareBadge
                        : t.hero.distanceFareBadge}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                    <p className="text-xs text-[#667085] max-w-md">
                      {t.hero.fareNote}
                    </p>
                    <Link
                      href={`/contact?destination=${encodeURIComponent(
                        checkedDestination.name
                      )}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#171717] hover:underline"
                    >
                      <span>{t.hero.requestRide}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Right Column: Realistic Autorickshaw Visual */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
              <img
                src={vehiclePhoto}
                alt="Namma Auto Mudipu autorickshaw in Mudipu, Mangalore"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
