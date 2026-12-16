"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  Home,
  Hourglass,
  Info,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HeartPulse,
  GraduationCap,
  Bus,
  TrainFront,
  Plane,
  Landmark,
  ShoppingBag,
  Trees,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { Button } from "@/components/ui/button";
import {
  calculateEstimatedFare,
  type FareCalculationResult,
  type ReturnOption,
  type TripType,
} from "@/lib/fare-engine";
import type { DestinationWithFare } from "@/lib/data/public-data";
import {
  buildTelHref,
  buildWhatsAppUrl,
  cn,
  formatINR,
  getTodayIST,
} from "@/lib/utils";
import type {
  BusinessSettings,
  DestinationCategory,
  DriverProfile,
  FareSettings,
} from "@/types/database";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "map-pin": MapPin,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  bus: Bus,
  "train-front": TrainFront,
  plane: Plane,
  landmark: Landmark,
  "shopping-bag": ShoppingBag,
  trees: Trees,
};

const CATEGORY_ICON_COLORS: Record<string, string> = {
  hospitals: "text-[#DC2626] bg-[#FEF2F2]",
  "colleges-universities": "text-[#2563EB] bg-[#EFF6FF]",
  "bus-stands": "text-[#EA580C] bg-[#FFF7ED]",
  "railway-stations": "text-[#7C3AED] bg-[#F5F3FF]",
  airport: "text-[#0284C7] bg-[#F0F9FF]",
  "nearby-villages": "text-[#15803D] bg-[#F0FDF4]",
};

interface DestinationsClientProps {
  business: BusinessSettings;
  driver: DriverProfile;
  fareSettings: FareSettings;
  categories: DestinationCategory[];
  destinations: DestinationWithFare[];
  initialCategorySlug?: string;
}

type SortOption = "featured" | "distance" | "fare" | "alpha";

export function DestinationsClient({
  business,
  driver,
  fareSettings,
  categories,
  destinations,
  initialCategorySlug = "",
}: DestinationsClientProps) {
  const { lang } = useLanguage();
  const formRef = useRef<HTMLDivElement>(null);

  const todayIST = useMemo(() => getTodayIST(), []);

  // Unique starting locations from DB + default pickup
  const pickupOptions = useMemo(() => {
    const set = new Set<string>([business.default_pickup_name]);
    destinations.forEach((d) => {
      if (d.starting_location) set.add(d.starting_location);
    });
    return Array.from(set);
  }, [business.default_pickup_name, destinations]);

  // Main Ride Search Form State
  const [tripType, setTripType] = useState<TripType>("one_way");
  const [pickupLocation, setPickupLocation] = useState(
    business.default_pickup_name
  );
  const [selectedDestId, setSelectedDestId] = useState<string>(
    destinations[0]?.id ?? ""
  );
  const [destQuery, setDestQuery] = useState<string>(
    destinations[0]?.name ?? ""
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [dateMode, setDateMode] = useState<"today" | "custom">("today");
  const [rideDate, setRideDate] = useState<string>(todayIST);
  const [timeMode, setTimeMode] = useState<"now" | "custom">("now");
  const [pickupTime, setPickupTime] = useState<string>("09:00");

  const [waitingEnabled, setWaitingEnabled] = useState(false);
  const [waitingPreset, setWaitingPreset] = useState<"30" | "60" | "120" | "custom">("60");
  const [customWaitingMinutes, setCustomWaitingMinutes] = useState<string>("45");

  const [returnOption, setReturnOption] = useState<ReturnOption>("wait_and_return");
  const [returnDate, setReturnDate] = useState<string>(todayIST);
  const [returnTime, setReturnTime] = useState<string>("17:00");

  // Fare Calculation Result State
  const [fareLoading, setFareLoading] = useState(false);
  const [fareError, setFareError] = useState<string | null>(null);
  const [fareResult, setFareResult] = useState<{
    destination: DestinationWithFare;
    fare: FareCalculationResult;
  } | null>(null);

  // Advance Booking Form State
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Directory Filter & Sort State
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(
    initialCategorySlug
  );
  const [directorySearch, setDirectorySearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showAllRows, setShowAllRows] = useState(false);

  // Custom Destination Enquiry State
  const [customDestName, setCustomDestName] = useState("");
  const [customPickup, setCustomPickup] = useState(business.default_pickup_name);
  const [customLandmark, setCustomLandmark] = useState("");

  // Info Strip Active Item
  const [activeInfoKey, setActiveInfoKey] = useState<string | null>(null);

  // Deduplicated & sorted destinations for autocomplete (popular first)
  const autocompleteOptions = useMemo(() => {
    const seen = new Set<string>();
    const unique = destinations.filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });

    const sorted = [...unique].sort((a, b) => {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    const q = destQuery.trim().toLowerCase();
    if (!q) return sorted;

    return sorted.filter((d) => {
      const en = d.name.toLowerCase().includes(q);
      const kn = d.name_kn?.toLowerCase().includes(q) ?? false;
      const alt = d.alternate_names.some((a) => a.toLowerCase().includes(q));
      const lm = d.landmark?.toLowerCase().includes(q) ?? false;
      const lmKn = d.landmark_kn?.toLowerCase().includes(q) ?? false;
      return en || kn || alt || lm || lmKn;
    });
  }, [destinations, destQuery]);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === selectedDestId) ?? null,
    [destinations, selectedDestId]
  );

  // Sync destQuery when language changes if a destination is selected
  useEffect(() => {
    if (selectedDestination) {
      setDestQuery(
        lang === "kn" && selectedDestination.name_kn
          ? selectedDestination.name_kn
          : selectedDestination.name
      );
    }
  }, [lang, selectedDestination]);

  const effectiveWaitingMinutes = useMemo(() => {
    if (!waitingEnabled) return 0;
    if (waitingPreset === "custom") {
      const parsed = parseInt(customWaitingMinutes, 10);
      return Number.isNaN(parsed) || parsed < 0 ? 0 : Math.min(parsed, 720);
    }
    return parseInt(waitingPreset, 10);
  }, [waitingEnabled, waitingPreset, customWaitingMinutes]);

  const handleSelectDestination = (dest: DestinationWithFare) => {
    setSelectedDestId(dest.id);
    setDestQuery(lang === "kn" && dest.name_kn ? dest.name_kn : dest.name);
    setDropdownOpen(false);
    setFareError(null);
  };

  const handleRowClickToPopulate = (dest: DestinationWithFare) => {
    handleSelectDestination(dest);
    if (dest.starting_location) {
      setPickupLocation(dest.starting_location);
    }
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCheckFare = async (e: React.FormEvent) => {
    e.preventDefault();
    setFareError(null);
    setBookingFeedback(null);

    if (!selectedDestination) {
      setFareError(
        lang === "kn"
          ? "ದಯವಿಟ್ಟು ಪಟ್ಟಿಯಿಂದ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
          : "Please select a destination from the list, or use the custom destination enquiry below."
      );
      return;
    }

    const effectiveDate = dateMode === "today" ? todayIST : rideDate;
    if (effectiveDate < todayIST) {
      setFareError("Past dates cannot be selected. Please choose today or a future date.");
      return;
    }

    if (tripType === "round_trip" && returnOption === "return_later") {
      if (!returnDate || !returnTime) {
        setFareError("Please select a return date and return pickup time.");
        return;
      }
      if (returnDate < effectiveDate) {
        setFareError("Return date cannot be earlier than the ride date.");
        return;
      }
    }

    setFareLoading(true);
    try {
      const res = await fetch("/api/fare/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: selectedDestination.id,
          tripType,
          returnOption,
          waitingEnabled,
          waitingMinutes: effectiveWaitingMinutes,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Unable to calculate fare.");
      }

      const data = await res.json();
      setFareResult({
        destination: selectedDestination,
        fare: data.fare,
      });
    } catch {
      // Fallback to pure client engine if network fails
      const localResult = calculateEstimatedFare({
        distanceKm: Number(selectedDestination.road_distance_km),
        pricingMethod: selectedDestination.pricing_method,
        fixedFare:
          selectedDestination.fixed_fare !== null
            ? Number(selectedDestination.fixed_fare)
            : null,
        tripType,
        returnOption,
        waitingEnabled,
        waitingMinutes: effectiveWaitingMinutes,
        settings: {
          minimumFare: Number(fareSettings.minimum_fare),
          minimumFareDistanceKm: Number(fareSettings.minimum_fare_distance_km),
          perKmRate: Number(fareSettings.per_km_rate),
          roundingRule: fareSettings.rounding_rule,
          waitingFreeMinutes: fareSettings.waiting_free_minutes ?? 15,
          waitingChargePerMin: fareSettings.waiting_charge_per_min ?? 0,
          nightChargeMultiplier: fareSettings.night_charge_multiplier ?? 1,
          additionalStopCharge: fareSettings.additional_stop_charge ?? 0,
        },
      });
      setFareResult({
        destination: selectedDestination,
        fare: localResult,
      });
    } finally {
      setFareLoading(false);
    }
  };

  const handleSubmitAdvanceBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fareResult) return;
    setBookingSubmitting(true);
    setBookingFeedback(null);

    const effectiveDate = dateMode === "today" ? todayIST : rideDate;
    const effectiveTime = timeMode === "now" ? "Now" : pickupTime;

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          pickupLocation,
          destinationId: fareResult.destination.id,
          destinationName: fareResult.destination.name,
          tripType,
          rideDate: effectiveDate,
          pickupTime: effectiveTime,
          waitingEnabled,
          waitingDurationMinutes: effectiveWaitingMinutes,
          returnOption: tripType === "round_trip" ? returnOption : undefined,
          returnDate:
            tripType === "round_trip" && returnOption === "return_later"
              ? returnDate
              : undefined,
          returnTime:
            tripType === "round_trip" && returnOption === "return_later"
              ? returnTime
              : undefined,
          estimatedFare: fareResult.fare.estimatedFare,
          estimatedDistanceKm: fareResult.destination.road_distance_km,
          notes: bookingNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit booking request.");
      }
      setBookingFeedback({
        type: "success",
        message:
          data.message ||
          "Your ride request has been submitted (Pending Confirmation).",
      });
      setCustomerName("");
      setCustomerPhone("");
      setBookingNotes("");
    } catch (err) {
      setBookingFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to submit request. Please contact the driver directly.",
      });
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Directory Filtering & Sorting
  const filteredDirectory = useMemo(() => {
    let list = [...destinations];

    if (activeCategorySlug) {
      list = list.filter((d) => d.category?.slug === activeCategorySlug);
    }

    const q = directorySearch.trim().toLowerCase();
    if (q) {
      list = list.filter((d) => {
        const en = d.name.toLowerCase().includes(q);
        const kn = d.name_kn?.toLowerCase().includes(q) ?? false;
        const alt = d.alternate_names.some((a) => a.toLowerCase().includes(q));
        return en || kn || alt;
      });
    }

    switch (sortBy) {
      case "distance":
        list.sort((a, b) => Number(a.road_distance_km) - Number(b.road_distance_km));
        break;
      case "fare":
        list.sort((a, b) => (a.computed_fare ?? 0) - (b.computed_fare ?? 0));
        break;
      case "alpha":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "featured":
      default:
        list.sort((a, b) => {
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return a.name.localeCompare(b.name);
        });
        break;
    }

    return list;
  }, [destinations, activeCategorySlug, directorySearch, sortBy]);

  const visibleDirectory = showAllRows
    ? filteredDirectory
    : filteredDirectory.slice(0, 8);

  const heroImageUrl =
    selectedDestination?.image_url ||
    driver.vehicle_photo_url ||
    "/images/auto-hero.jpg";

  const infoItems = [
    {
      key: "waiting",
      icon: Hourglass,
      title: lang === "kn" ? "ಕಾಯುವ ಶುಲ್ಕ" : "Waiting Charges",
      summary:
        lang === "kn"
          ? `ಮೊದಲ ${fareSettings.waiting_free_minutes ?? 15} ನಿಮಿಷ ಉಚಿತ`
          : `As per duration (e.g. first ${fareSettings.waiting_free_minutes ?? 15} min free)`,
      detail:
        lang === "kn"
          ? `ನಿಗದಿತ ಉಚಿತ ಅವಧಿಯ ನಂತರ ಪ್ರತಿ ನಿಮಿಷಕ್ಕೆ ₹${fareSettings.waiting_charge_per_min ?? 0} ಅನ್ವಯವಾಗಬಹುದು.`
          : `Waiting charges depend on the configured waiting policy (${fareSettings.waiting_free_minutes ?? 15} minutes free, then ₹${fareSettings.waiting_charge_per_min ?? 0}/min if waiting is enabled).`,
    },
    {
      key: "round_trip",
      icon: RefreshCw,
      title: lang === "kn" ? "ರಿಟರ್ನ್ ಪ್ರಯಾಣ" : "Round Trip",
      summary:
        lang === "kn"
          ? "ಅದೇ ಆಟೋದಲ್ಲಿ ಹಿಂತಿರುಗಿ"
          : "Return with the same auto",
      detail:
        lang === "kn"
          ? "ವೇಟ್ & ರಿಟರ್ನ್: ಅದೇ ಆಟೋ ಕಾಯುತ್ತದೆ. ನಂತರ ಹಿಂತಿರುಗಿ: ಪ್ರತ್ಯೇಕ ಪಿಕಪ್ ವಿನಂತಿ."
          : "Wait & Return keeps the same auto waiting for your return. Return Later books a separate return pickup time subject to driver confirmation.",
    },
    {
      key: "advance",
      icon: Calendar,
      title: lang === "kn" ? "ಮುಂಗಡ ಬುಕಿಂಗ್" : "Advance Booking",
      summary:
        lang === "kn"
          ? "ನಿಮ್ಮ ಪ್ರಯಾಣ ನಿಗದಿಪಡಿಸಿ"
          : "Schedule your ride",
      detail:
        lang === "kn"
          ? "ಮುಂಗಡ ಬುಕಿಂಗ್ ವಿನಂತಿಗಳಿಗೆ ಚಾಲಕರ ದೃಢೀಕರಣ ಅಗತ್ಯವಿರುತ್ತದೆ."
          : "Advance ride requests are saved as Pending Confirmation until the driver confirms availability.",
    },
    {
      key: "fare_note",
      icon: Info,
      title: lang === "kn" ? "ದರ ಸೂಚನೆ" : "Fare Note",
      summary:
        lang === "kn"
          ? "ಅಂದಾಜು ದರ ಮಾತ್ರ. ಚಾಲಕರೊಂದಿಗೆ ದೃಢೀಕರಿಸಿ."
          : "Estimated fare only. Confirm with driver.",
      detail:
        lang === "kn"
          ? business.fare_disclaimer_kn
          : business.fare_disclaimer,
    },
  ];

  const effectiveDateStr = dateMode === "today" ? todayIST : rideDate;
  const effectiveTimeStr = timeMode === "now" ? "Now" : pickupTime;

  return (
    <div className="bg-white">
      {/* 1. HERO + MAIN RIDE SEARCH FORM */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-[#667085]"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#171717]"
          >
            <Home className="h-3.5 w-3.5" />
            <span>{lang === "kn" ? "ಮುಖಪುಟ" : "Home"}</span>
          </Link>
          <span>/</span>
          <span className="text-[#171717]">
            {lang === "kn" ? "ಸ್ಥಳಗಳು" : "Destinations"}
          </span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Heading & Main Search Card */}
          <div ref={formRef} className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
                {lang === "kn" ? "ಆಟೋ ಹುಡುಕಿ" : "Find a Ride"}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-[#667085]">
                {lang === "kn"
                  ? "ಅಂದಾಜು ದರವನ್ನು ಪರಿಶೀಲಿಸಿ, ಪ್ರಯಾಣದ ವಿಧವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ."
                  : "Check estimated fare, choose trip type and contact the driver."}
              </p>
            </div>

            {/* Main Ride Search Card */}
            <form
              onSubmit={handleCheckFare}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6 shadow-xs space-y-4"
            >
              {/* A. Trip Type Selector */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTripType("one_way")}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer",
                    tripType === "one_way"
                      ? "border-[#FFC928] bg-[#FFF8DF]"
                      : "border-[#E5E7EB] bg-white hover:bg-[#F6F7F8]"
                  )}
                >
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <div className="text-sm font-semibold text-[#171717]">
                      {lang === "kn" ? "ಒನ್ ವೇ" : "One Way"}
                    </div>
                    <div className="text-xs text-[#667085]">
                      {lang === "kn" ? "ಗಮ್ಯಸ್ಥಾನಕ್ಕೆ ಪ್ರಯಾಣ" : "Go to destination"}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTripType("round_trip")}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer",
                    tripType === "round_trip"
                      ? "border-[#FFC928] bg-[#FFF8DF]"
                      : "border-[#E5E7EB] bg-white hover:bg-[#F6F7F8]"
                  )}
                >
                  <RefreshCw className="h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <div className="text-sm font-semibold text-[#171717]">
                      {lang === "kn" ? "ರೌಂಡ್ ಟ್ರಿಪ್" : "Round Trip"}
                    </div>
                    <div className="text-xs text-[#667085]">
                      {lang === "kn"
                        ? "ಹೋಗಿ ಹಿಂತಿರುಗಿ (ಅದೇ ಆಟೋ)"
                        : "Go and return (Same auto)"}
                    </div>
                  </div>
                </button>
              </div>

              {/* B. Pickup & C. Autocomplete Destination */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="ride-from"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಎಲ್ಲಿಂದ" : "From"}
                  </label>
                  <div className="relative flex items-center">
                    <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-[#171717]" />
                    {pickupOptions.length > 1 ? (
                      <select
                        id="ride-from"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                      >
                        {pickupOptions.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="ride-from"
                        type="text"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                {/* Direction icon */}
                <div className="hidden sm:flex sm:col-span-1 justify-center pb-3 text-[#667085]">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>

                {/* Destination Autocomplete */}
                <div className="relative sm:col-span-6">
                  <label
                    htmlFor="ride-to"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಎಲ್ಲಿಗೆ" : "To"}
                  </label>
                  <div className="relative flex items-center">
                    <Navigation className="pointer-events-none absolute left-3 h-4 w-4 text-[#168A43]" />
                    <input
                      id="ride-to"
                      type="text"
                      role="combobox"
                      aria-expanded={dropdownOpen}
                      aria-controls="dest-autocomplete-list"
                      autoComplete="off"
                      placeholder={
                        lang === "kn"
                          ? "ಸ್ಥಳ ಹುಡುಕಿ..."
                          : "Search destination or landmark..."
                      }
                      value={destQuery}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setDestQuery(e.target.value);
                        setSelectedDestId("");
                        setDropdownOpen(true);
                      }}
                      className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-9 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Toggle destinations list"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-md text-[#667085] hover:bg-[#F6F7F8] cursor-pointer"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>

                  {dropdownOpen && (
                    <div
                      id="dest-autocomplete-list"
                      role="listbox"
                      className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1 shadow-lg"
                    >
                      {autocompleteOptions.length === 0 ? (
                        <div className="p-3 text-xs text-[#667085]">
                          No matching destination found. Use &ldquo;Can&apos;t find your destination?&rdquo; below.
                        </div>
                      ) : (
                        autocompleteOptions.map((dest) => {
                          const label =
                            lang === "kn" && dest.name_kn
                              ? dest.name_kn
                              : dest.name;
                          const catLabel =
                            lang === "kn" && dest.category?.name_kn
                              ? dest.category.name_kn
                              : dest.category?.name;
                          return (
                            <button
                              key={dest.id}
                              type="button"
                              role="option"
                              aria-selected={selectedDestId === dest.id}
                              onClick={() => handleSelectDestination(dest)}
                              className={cn(
                                "flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm cursor-pointer",
                                selectedDestId === dest.id
                                  ? "bg-[#FFF8DF] font-semibold text-[#171717]"
                                  : "hover:bg-[#F6F7F8] text-[#171717]"
                              )}
                            >
                              <div>
                                <div>{label}</div>
                                <div className="text-xs text-[#667085]">
                                  {catLabel ? `${catLabel} · ` : ""}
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

              {/* D. Date, Time & E. Waiting Toggle */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* Date */}
                <div className="sm:col-span-3">
                  <label
                    htmlFor="ride-date-mode"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ದಿನಾಂಕ" : "Ride Date"}
                  </label>
                  <div className="relative">
                    <select
                      id="ride-date-mode"
                      value={dateMode}
                      onChange={(e) =>
                        setDateMode(e.target.value as "today" | "custom")
                      }
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    >
                      <option value="today">Today</option>
                      <option value="custom">Select Date</option>
                    </select>
                  </div>
                  {dateMode === "custom" && (
                    <input
                      type="date"
                      min={todayIST}
                      value={rideDate}
                      onChange={(e) => setRideDate(e.target.value)}
                      className="mt-2 h-10 w-full rounded-lg border border-[#E5E7EB] px-2.5 text-sm text-[#171717]"
                    />
                  )}
                </div>

                {/* Pickup Time */}
                <div className="sm:col-span-3">
                  <label
                    htmlFor="ride-time-mode"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಸಮಯ" : "Pickup Time"}
                  </label>
                  <div className="relative">
                    <select
                      id="ride-time-mode"
                      value={timeMode}
                      onChange={(e) =>
                        setTimeMode(e.target.value as "now" | "custom")
                      }
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    >
                      <option value="now">Now</option>
                      <option value="custom">Select Time</option>
                    </select>
                  </div>
                  {timeMode === "custom" && (
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="mt-2 h-10 w-full rounded-lg border border-[#E5E7EB] px-2.5 text-sm text-[#171717]"
                    />
                  )}
                </div>

                {/* Waiting at Destination Toggle */}
                <div className="sm:col-span-6">
                  <div className="flex h-full min-h-[44px] items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3.5 py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Hourglass className="h-4 w-4 shrink-0 text-[#667085]" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#171717]">
                          {lang === "kn"
                            ? "ಗಮ್ಯಸ್ಥಾನದಲ್ಲಿ ಕಾಯುವಿಕೆ"
                            : "Waiting at Destination"}
                        </div>
                        <div className="truncate text-[11px] text-[#667085]">
                          For hospital visits, shopping &amp; appointments
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={waitingEnabled}
                      aria-label="Toggle waiting at destination"
                      onClick={() => setWaitingEnabled((w) => !w)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer",
                        waitingEnabled ? "bg-[#168A43]" : "bg-[#D1D5DB]"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                          waitingEnabled ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Conditional Waiting Duration Selector */}
              {waitingEnabled && (
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#171717]">
                      Waiting Duration
                    </span>
                    <span className="text-xs text-[#667085]">
                      First {fareSettings.waiting_free_minutes ?? 15} min free
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "30", label: "30 minutes" },
                      { id: "60", label: "1 hour" },
                      { id: "120", label: "2 hours" },
                      { id: "custom", label: "Custom" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setWaitingPreset(
                            opt.id as "30" | "60" | "120" | "custom"
                          )
                        }
                        className={cn(
                          "rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer",
                          waitingPreset === opt.id
                            ? "border-[#171717] bg-[#171717] text-white"
                            : "border-[#E5E7EB] bg-white text-[#171717] hover:bg-white/80"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {waitingPreset === "custom" && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={5}
                        max={720}
                        value={customWaitingMinutes}
                        onChange={(e) => setCustomWaitingMinutes(e.target.value)}
                        className="h-10 w-28 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
                      />
                      <span className="text-xs text-[#667085]">minutes</span>
                    </div>
                  )}
                </div>
              )}

              {/* F. Conditional Round-Trip Options */}
              {tripType === "round_trip" && (
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-3.5 space-y-3">
                  <div className="text-xs font-semibold text-[#171717]">
                    Return Journey Option
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setReturnOption("wait_and_return")}
                      className={cn(
                        "rounded-lg border p-3 text-left cursor-pointer",
                        returnOption === "wait_and_return"
                          ? "border-[#171717] bg-white font-semibold"
                          : "border-[#E5E7EB] bg-white/60 text-[#667085]"
                      )}
                    >
                      <div className="text-xs font-semibold text-[#171717]">
                        Wait &amp; Return
                      </div>
                      <div className="text-[11px] text-[#667085]">
                        Same auto waits and brings you back
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReturnOption("return_later")}
                      className={cn(
                        "rounded-lg border p-3 text-left cursor-pointer",
                        returnOption === "return_later"
                          ? "border-[#171717] bg-white font-semibold"
                          : "border-[#E5E7EB] bg-white/60 text-[#667085]"
                      )}
                    >
                      <div className="text-xs font-semibold text-[#171717]">
                        Return Later
                      </div>
                      <div className="text-[11px] text-[#667085]">
                        Separate return pickup requested later
                      </div>
                    </button>
                  </div>

                  {returnOption === "return_later" && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#667085]">
                            Return Date
                          </label>
                          <input
                            type="date"
                            min={effectiveDateStr}
                            value={returnDate}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#667085]">
                            Return Pickup Time
                          </label>
                          <input
                            type="time"
                            value={returnTime}
                            onChange={(e) => setReturnTime(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-[#92400E]">
                        Note: A later return pickup requires separate confirmation from the driver.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {fareError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{fareError}</span>
                </div>
              )}

              {/* G. Primary Check Fare Button */}
              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={fareLoading}
                className="w-full"
              >
                {fareLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>{lang === "kn" ? "ದರ ಪರಿಶೀಲಿಸಿ" : "Check Fare"}</span>
              </Button>
            </form>

            {/* 6. FARE RESULT INTERFACE */}
            {fareResult && (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                      YOUR JOURNEY
                    </div>
                    <h2 className="mt-0.5 text-xl font-bold text-[#171717]">
                      {pickupLocation} →{" "}
                      {lang === "kn" && fareResult.destination.name_kn
                        ? fareResult.destination.name_kn
                        : fareResult.destination.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#667085]">
                      <span>
                        Trip:{" "}
                        <strong className="text-[#171717]">
                          {fareResult.fare.tripType === "round_trip"
                            ? fareResult.fare.returnOption === "return_later"
                              ? "Round Trip (Return Later)"
                              : "Round Trip (Wait & Return)"
                            : "One Way"}
                        </strong>
                      </span>
                      <span>
                        Distance:{" "}
                        <strong className="text-[#171717]">
                          {fareResult.destination.road_distance_km} km
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-xs font-medium text-[#667085]">
                      Estimated Fare
                    </div>
                    <div className="text-3xl font-bold text-[#171717]">
                      {formatINR(fareResult.fare.estimatedFare)}
                    </div>
                  </div>
                </div>

                {/* Breakdown Table */}
                <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5 text-xs space-y-2">
                  <div className="flex justify-between text-[#667085]">
                    <span>
                      {fareResult.fare.pricingMethod === "fixed"
                        ? "Fixed Route Base Fare"
                        : `Base Minimum Fare (up to ${fareSettings.minimum_fare_distance_km} km)`}
                    </span>
                    <span className="font-medium text-[#171717]">
                      {formatINR(fareResult.fare.baseFareComponent)}
                    </span>
                  </div>

                  {fareResult.fare.extraDistanceCharge > 0 && (
                    <div className="flex justify-between text-[#667085]">
                      <span>
                        Additional Distance ({fareResult.fare.extraDistanceKm} km × ₹
                        {fareSettings.per_km_rate}/km)
                      </span>
                      <span className="font-medium text-[#171717]">
                        {formatINR(fareResult.fare.extraDistanceCharge)}
                      </span>
                    </div>
                  )}

                  {fareResult.fare.tripType === "round_trip" && (
                    <div className="flex justify-between text-[#667085]">
                      <span>
                        Return Journey
                        {fareResult.fare.returnOption === "return_later"
                          ? " (separate confirmation required)"
                          : ""}
                      </span>
                      <span className="font-medium text-[#171717]">
                        {formatINR(fareResult.fare.returnFare)}
                      </span>
                    </div>
                  )}

                  {waitingEnabled && (
                    <div className="flex justify-between text-[#667085]">
                      <span>
                        Waiting Charge ({effectiveWaitingMinutes} min total,{" "}
                        {fareResult.fare.billableWaitingMinutes} min billable)
                      </span>
                      <span className="font-medium text-[#171717]">
                        {formatINR(fareResult.fare.waitingCharge)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-[#E5E7EB] pt-2 text-sm font-bold text-[#171717]">
                    <span>Total Estimated Amount</span>
                    <span>{formatINR(fareResult.fare.estimatedFare)}</span>
                  </div>
                </div>

                <p className="text-xs text-[#667085]">
                  Final fare and availability will be confirmed by the driver.
                </p>

                {/* Result Actions */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <a
                    href={buildWhatsAppUrl({
                      whatsappNumber: business.whatsapp_number,
                      pickup: pickupLocation,
                      destination: fareResult.destination.name,
                      distanceKm: fareResult.destination.road_distance_km,
                      estimatedFare: fareResult.fare.estimatedFare,
                      tripType,
                      rideDate: effectiveDateStr,
                      pickupTime: effectiveTimeStr,
                      waitingLabel: waitingEnabled
                        ? `${effectiveWaitingMinutes} minutes`
                        : undefined,
                      returnOptionLabel:
                        tripType === "round_trip"
                          ? returnOption === "return_later"
                            ? `Return Later (${returnDate} at ${returnTime})`
                            : "Wait & Return"
                          : undefined,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-4 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Request on WhatsApp</span>
                  </a>

                  <a
                    href={buildTelHref(business.primary_phone)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Driver</span>
                  </a>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowBookingForm((v) => !v)}
                    className="h-11"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Advance Request</span>
                  </Button>
                </div>

                {/* 12. Inline Advance Booking Request Form */}
                {showBookingForm && (
                  <form
                    onSubmit={handleSubmitAdvanceBooking}
                    className="mt-3 rounded-lg border border-[#E5E7EB] bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#171717]">
                        Submit Advance Ride Request
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowBookingForm(false)}
                        className="text-xs text-[#667085] hover:text-[#171717] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#667085]">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Rajesh"
                          className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#171717]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#667085]">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#171717]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#667085]">
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={bookingNotes}
                        onChange={(e) => setBookingNotes(e.target.value)}
                        placeholder="Landmark, luggage, or special instructions"
                        className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-sm text-[#171717]"
                      />
                    </div>

                    {bookingFeedback && (
                      <div
                        className={cn(
                          "flex items-start gap-2 rounded-lg border p-3 text-xs",
                          bookingFeedback.type === "success"
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-red-200 bg-red-50 text-red-700"
                        )}
                      >
                        {bookingFeedback.type === "success" ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        )}
                        <span>{bookingFeedback.message}</span>
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={bookingSubmitting}
                      className="w-full sm:w-auto"
                    >
                      {bookingSubmitting && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>Submit Ride Request</span>
                    </Button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Destination-Based / Auto Photograph */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
              <img
                src={heroImageUrl}
                alt={
                  selectedDestination
                    ? `${selectedDestination.name} — Namma Auto Mudipu`
                    : "Namma Auto Mudipu autorickshaw"
                }
                className="aspect-[4/3] lg:aspect-[4/4.2] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. HORIZONTAL CATEGORY FILTERS */}
      <section className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setActiveCategorySlug("")}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-4 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
              activeCategorySlug === ""
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#E5E7EB] bg-white text-[#171717] hover:bg-[#F6F7F8]"
            )}
          >
            <span>{lang === "kn" ? "ಎಲ್ಲಾ ಸ್ಥಳಗಳು" : "All Destinations"}</span>
          </button>

          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon_name] ?? MapPin;
            const isSelected = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setActiveCategorySlug(isSelected ? "" : cat.slug)
                }
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                  isSelected
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E5E7EB] bg-white text-[#171717] hover:bg-[#F6F7F8]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{lang === "kn" && cat.name_kn ? cat.name_kn : cat.name}</span>
              </button>
            );
          })}

          {activeCategorySlug && (
            <button
              type="button"
              onClick={() => setActiveCategorySlug("")}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-medium text-[#667085] hover:text-[#171717] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </section>

      {/* 8. POPULAR ROUTES / DESTINATIONS LIST */}
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">
              {lang === "kn"
                ? "ಮುಡಿಪುವಿನಿಂದ ಪ್ರಮುಖ ಮಾರ್ಗಗಳು"
                : `Popular Routes from ${business.default_pickup_name}`}
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Showing {filteredDirectory.length} destination
              {filteredDirectory.length === 1 ? "" : "s"} · Click any route to check round-trip or waiting fare
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]" />
              <input
                type="text"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Filter routes..."
                aria-label="Filter destinations list"
                className="h-10 w-44 sm:w-52 rounded-lg border border-[#E5E7EB] bg-white pl-8 pr-3 text-xs sm:text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort destinations"
              className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs sm:text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
            >
              <option value="featured">Sort: Popular</option>
              <option value="distance">Sort: Distance</option>
              <option value="fare">Sort: Estimated Fare</option>
              <option value="alpha">Sort: A–Z</option>
            </select>

            {filteredDirectory.length > 8 && !showAllRows && (
              <button
                type="button"
                onClick={() => setShowAllRows(true)}
                className="inline-flex h-10 items-center gap-1 text-xs sm:text-sm font-semibold text-[#171717] hover:underline px-2 cursor-pointer"
              >
                <span>View All Destinations</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Clean Route List matching Reference */}
        <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {visibleDirectory.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-medium text-[#171717]">
                No destinations match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategorySlug("");
                  setDirectorySearch("");
                }}
                className="text-xs font-semibold text-[#171717] underline cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            visibleDirectory.map((dest) => {
              const catSlug = dest.category?.slug ?? "";
              const Icon =
                CATEGORY_ICONS[dest.category?.icon_name ?? "map-pin"] ?? MapPin;
              const iconColor =
                CATEGORY_ICON_COLORS[catSlug] ?? "text-[#171717] bg-[#F6F7F8]";
              const destName =
                lang === "kn" && dest.name_kn ? dest.name_kn : dest.name;
              const catName =
                lang === "kn" && dest.category?.name_kn
                  ? dest.category.name_kn
                  : dest.category?.name ?? "Local Destination";

              return (
                <div
                  key={dest.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 hover:bg-[#F6F7F8]/60 transition-colors"
                >
                  {/* Name & Category */}
                  <button
                    type="button"
                    onClick={() => handleRowClickToPopulate(dest)}
                    className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    {dest.image_url ? (
                      <img
                        src={dest.image_url}
                        alt={destName}
                        className="h-10 w-10 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                      />
                    ) : (
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                          iconColor
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-[#171717] truncate">
                        {destName}
                      </div>
                      <div className="text-xs text-[#667085]">{catName}</div>
                    </div>
                  </button>

                  {/* Distance + Fare + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end sm:gap-8">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#171717] min-w-[70px]">
                      <Navigation className="h-3.5 w-3.5 text-[#667085]" />
                      <span>{dest.road_distance_km} km</span>
                    </div>

                    <div className="min-w-[110px]">
                      <div className="text-base font-bold text-[#171717]">
                        {formatINR(dest.computed_fare)}
                      </div>
                      <div className="text-[11px] text-[#667085]">
                        Est. fare (One Way)
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={buildWhatsAppUrl({
                          whatsappNumber: business.whatsapp_number,
                          pickup: dest.starting_location,
                          destination: dest.name,
                          distanceKm: dest.road_distance_km,
                          estimatedFare: dest.computed_fare,
                          tripType: "one_way",
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#168A43] px-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={buildTelHref(business.primary_phone)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-xs sm:text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
                      >
                        <Phone className="h-4 w-4" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 10. CUSTOM DESTINATION ENQUIRY */}
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#171717]">
                Can&apos;t find your destination?
              </h2>
              <p className="text-xs sm:text-sm text-[#667085]">
                Enter your village, hospital, or landmark to ask the driver directly on WhatsApp.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3 lg:max-w-3xl">
              <input
                type="text"
                value={customPickup}
                onChange={(e) => setCustomPickup(e.target.value)}
                placeholder="Pickup location"
                className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
              />
              <input
                type="text"
                value={customDestName}
                onChange={(e) => setCustomDestName(e.target.value)}
                placeholder="Custom destination *"
                className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
              />
              <input
                type="text"
                value={customLandmark}
                onChange={(e) => setCustomLandmark(e.target.value)}
                placeholder="Optional landmark"
                className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#171717]"
              />
            </div>

            <a
              href={buildWhatsAppUrl({
                whatsappNumber: business.whatsapp_number,
                pickup: customPickup || business.default_pickup_name,
                destination: customDestName.trim() || "Custom Destination",
                landmark: customLandmark.trim() || undefined,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-4 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Get Fare on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 13. IMPORTANT INFORMATION STRIP */}
      <section className="mx-auto max-w-[1440px] px-4 pt-2 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {infoItems.map((item) => {
              const Icon = item.icon;
              const isOpen = activeInfoKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setActiveInfoKey(isOpen ? null : item.key)
                  }
                  className={cn(
                    "flex items-start gap-3 rounded-lg p-2.5 text-left transition-colors cursor-pointer",
                    isOpen ? "bg-white border border-[#E5E7EB]" : "hover:bg-white/60"
                  )}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF8DF] text-[#171717] border border-[#FFC928]/40">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#171717]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#667085] mt-0.5">
                      {item.summary}
                    </div>
                    {isOpen && (
                      <p className="mt-2 text-xs leading-relaxed text-[#171717]">
                        {item.detail}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
