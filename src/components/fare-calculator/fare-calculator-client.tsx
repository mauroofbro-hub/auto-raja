"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Hourglass,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Route,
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
  DriverProfile,
  FareSettings,
} from "@/types/database";

interface FareCalculatorClientProps {
  business: BusinessSettings;
  driver: DriverProfile;
  fareSettings: FareSettings;
  destinations: DestinationWithFare[];
}

export function FareCalculatorClient({
  business,
  driver,
  fareSettings,
  destinations,
}: FareCalculatorClientProps) {
  const { lang } = useLanguage();
  const formRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [todayIST, setTodayIST] = useState<string>("");

  const pickupOptions = useMemo(() => {
    const set = new Set<string>([business.default_pickup_name]);
    destinations.forEach((d) => {
      if (d.starting_location) set.add(d.starting_location);
    });
    return Array.from(set);
  }, [business.default_pickup_name, destinations]);

  // Core Form State
  const [tripType, setTripType] = useState<TripType>("one_way");
  const [pickupLocation, setPickupLocation] = useState(
    business.default_pickup_name
  );
  const [selectedDestId, setSelectedDestId] = useState<string>("");
  const [destQuery, setDestQuery] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [swapNotice, setSwapNotice] = useState<string | null>(null);

  const [dateMode, setDateMode] = useState<"today" | "custom">("today");
  const [rideDate, setRideDate] = useState<string>("");
  const [timeMode, setTimeMode] = useState<"now" | "custom">("now");
  const [pickupTime, setPickupTime] = useState<string>("09:00");

  // Round-Trip State
  const [returnOption, setReturnOption] = useState<ReturnOption>("wait_and_return");
  const [returnDate, setReturnDate] = useState<string>("");
  const [returnTime, setReturnTime] = useState<string>("17:00");

  useEffect(() => {
    const today = getTodayIST();
    setTodayIST(today);
    setRideDate(today);
    setReturnDate(today);
  }, []);

  // Collapsible Additional Ride Options (collapsed by default)
  const [showAdditionalOptions, setShowAdditionalOptions] = useState(false);
  const [waitingEnabled, setWaitingEnabled] = useState(false);
  const [waitingPreset, setWaitingPreset] = useState<"15" | "30" | "60" | "120" | "custom">("60");
  const [customWaitingMinutes, setCustomWaitingMinutes] = useState<string>("45");

  const [showStopSelector, setShowStopSelector] = useState(false);
  const [additionalStopId, setAdditionalStopId] = useState<string>("");
  const [pickupLandmark, setPickupLandmark] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Custom Destination Enquiry (when not listed)
  const [showCustomEnquiry, setShowCustomEnquiry] = useState(false);
  const [customDestText, setCustomDestText] = useState("");
  const [customLandmarkText, setCustomLandmarkText] = useState("");

  // Calculation Result State (null by default — no fictional fares!)
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [calcResult, setCalcResult] = useState<{
    journeyKey: string;
    destination: DestinationWithFare;
    fare: FareCalculationResult;
    snapshotPickup: string;
    snapshotDate: string;
    snapshotTime: string;
  } | null>(null);

  // Advance Ride Request State
  const [showAdvanceForm, setShowAdvanceForm] = useState(false);
  const [advName, setAdvName] = useState("");
  const [advPhone, setAdvPhone] = useState("");
  const [advSubmitting, setAdvSubmitting] = useState(false);
  const [advFeedback, setAdvFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Important Info Accordions
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  // Deduplicated Autocomplete Options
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
      return en || kn || alt || lm;
    });
  }, [destinations, destQuery]);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === selectedDestId) ?? null,
    [destinations, selectedDestId]
  );

  const effectiveWaitingMinutes = useMemo(() => {
    if (!waitingEnabled) return 0;
    if (waitingPreset === "custom") {
      const parsed = parseInt(customWaitingMinutes, 10);
      return Number.isNaN(parsed) || parsed < 0 ? 0 : Math.min(parsed, 720);
    }
    return parseInt(waitingPreset, 10);
  }, [waitingEnabled, waitingPreset, customWaitingMinutes]);

  // Dynamic waiting price preview helper
  const computeWaitingPreview = (mins: number): number => {
    const free = Math.max(0, fareSettings.waiting_free_minutes ?? 0);
    const rate = Math.max(0, fareSettings.waiting_charge_per_min ?? 0);
    return Math.round(Math.max(0, mins - free) * rate);
  };

  const currentJourneyKey = [
    tripType,
    pickupLocation,
    selectedDestId,
    dateMode,
    rideDate,
    timeMode,
    pickupTime,
    returnOption,
    returnDate,
    returnTime,
    waitingEnabled,
    waitingPreset,
    customWaitingMinutes,
    additionalStopId,
  ].join("|");

  const activeCalcResult =
    calcResult && calcResult.journeyKey === currentJourneyKey
      ? calcResult
      : null;

  const handleSwapLocations = () => {
    if (!selectedDestination) {
      setSwapNotice("Select a destination first to check if the reverse route is supported.");
      return;
    }
    // Check if reverse route exists in destinations (starting_location === selectedDestination.name && name === pickupLocation)
    const reverseRoute = destinations.find(
      (d) =>
        d.starting_location.toLowerCase() === selectedDestination.name.toLowerCase() &&
        d.name.toLowerCase() === pickupLocation.toLowerCase()
    );

    if (!reverseRoute) {
      setSwapNotice(
        `Reverse route from ${selectedDestination.name} to ${pickupLocation} is not pre-configured. Please contact the driver directly for a manual fare enquiry.`
      );
      return;
    }

    setPickupLocation(reverseRoute.starting_location);
    setSelectedDestId(reverseRoute.id);
    setDestQuery(
      lang === "kn" && reverseRoute.name_kn
        ? reverseRoute.name_kn
        : reverseRoute.name
    );
    setSwapNotice(null);
  };

  const handleCalculateFare = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalcError(null);
    setAdvFeedback(null);

    if (!selectedDestination) {
      setCalcError(
        lang === "kn"
          ? "ದಯವಿಟ್ಟು ಪಟ್ಟಿಯಿಂದ ಗಮ್ಯಸ್ಥಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
          : "Please select a destination from the dropdown list, or use the custom destination enquiry."
      );
      return;
    }

    const effectiveDate = dateMode === "today" ? todayIST : rideDate;
    if (effectiveDate < todayIST) {
      setCalcError("Past dates cannot be selected. Please choose today or a future date.");
      return;
    }

    if (tripType === "round_trip" && returnOption === "return_later") {
      if (!returnDate || !returnTime) {
        setCalcError("Please enter both return date and return pickup time.");
        return;
      }
      if (returnDate < effectiveDate) {
        setCalcError("Return date cannot be earlier than the ride date.");
        return;
      }
    }

    setCalcLoading(true);
    const effectiveTime = timeMode === "now" ? "Now" : pickupTime;
    const stopsCount =
      additionalStopId && (fareSettings.additional_stop_charge ?? 0) > 0 ? 1 : 0;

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
          additionalStopsCount: stopsCount,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Unable to calculate fare.");
      }

      const data = await res.json();
      setCalcResult({
        journeyKey: currentJourneyKey,
        destination: selectedDestination,
        fare: data.fare,
        snapshotPickup: pickupLocation,
        snapshotDate: effectiveDate,
        snapshotTime: effectiveTime,
      });
    } catch {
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
        additionalStopsCount: stopsCount,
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
      setCalcResult({
        journeyKey: currentJourneyKey,
        destination: selectedDestination,
        fare: localResult,
        snapshotPickup: pickupLocation,
        snapshotDate: effectiveDate,
        snapshotTime: effectiveTime,
      });
    } finally {
      setCalcLoading(false);
      // Auto-scroll to result on mobile
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  };

  const handleAdvanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calcResult || advSubmitting) return;

    setAdvSubmitting(true);
    setAdvFeedback(null);

    try {
      const notesCombined = [
        pickupLandmark ? `Pickup Landmark: ${pickupLandmark}` : "",
        additionalStopId
          ? `Additional Stop: ${
              destinations.find((d) => d.id === additionalStopId)?.name ?? ""
            }`
          : "",
        specialInstructions,
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: advName,
          customerPhone: advPhone,
          pickupLocation: calcResult.snapshotPickup,
          destinationId: calcResult.destination.id,
          destinationName: calcResult.destination.name,
          tripType,
          rideDate: calcResult.snapshotDate,
          pickupTime: calcResult.snapshotTime,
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
          estimatedFare: calcResult.fare.estimatedFare,
          estimatedDistanceKm: calcResult.destination.road_distance_km,
          notes: notesCombined || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request.");
      }
      setAdvFeedback({
        type: "success",
        message:
          data.message ||
          "Your ride request has been submitted (Pending Confirmation).",
      });
      setAdvName("");
      setAdvPhone("");
    } catch (err) {
      setAdvFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to submit request. Please call or WhatsApp the driver.",
      });
    } finally {
      setAdvSubmitting(false);
    }
  };

  const faqItems = [
    {
      id: "calc",
      icon: Calculator,
      q:
        lang === "kn"
          ? "ಆಟೋ ದರವನ್ನು ಹೇಗೆ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ?"
          : "How are fares calculated?",
      a: `Minimum fare is ₹${fareSettings.minimum_fare} for up to ${fareSettings.minimum_fare_distance_km} km, plus ₹${fareSettings.per_km_rate} per additional km (or a configured fixed route fare where applicable).`,
    },
    {
      id: "waiting",
      icon: Hourglass,
      q:
        lang === "kn"
          ? "ಕಾಯುವ ಶುಲ್ಕಗಳು ಯಾವುವು?"
          : "What are waiting charges?",
      a: `First ${fareSettings.waiting_free_minutes ?? 15} minutes of waiting are free. Beyond that, ₹${fareSettings.waiting_charge_per_min ?? 0} per minute applies only when Waiting at Destination is enabled.`,
    },
    {
      id: "roundtrip",
      icon: RefreshCw,
      q:
        lang === "kn"
          ? "ರೌಂಡ್ ಟ್ರಿಪ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?"
          : "How does a round trip work?",
      a: "Wait & Return keeps the same auto waiting for your return journey. Return Later lets you request a separate return pickup time subject to driver confirmation.",
    },
    {
      id: "returnlater",
      icon: Clock,
      q:
        lang === "kn"
          ? "ನಂತರ ಹಿಂತಿರುಗುವಿಕೆ (Return Later) ಎಂದರೇನು?"
          : "What is Return Later?",
      a: "The driver drops you at your destination and leaves without continuous waiting charges. A separate return pickup is requested for your chosen date and time.",
    },
    {
      id: "advance",
      icon: Calendar,
      q:
        lang === "kn"
          ? "ಮುಂಗಡವಾಗಿ ಬುಕ್ ಮಾಡುವುದು ಹೇಗೆ?"
          : "How do I book in advance?",
      a: "Select a future date and time, calculate your fare, and either send the details on WhatsApp or submit an Advance Request form (saved as Pending Confirmation).",
    },
    {
      id: "unlisted",
      icon: MapPin,
      q:
        lang === "kn"
          ? "ನನ್ನ ಸ್ಥಳ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲದಿದ್ದರೆ ಏನು ಮಾಡಬೇಕು?"
          : "What if my destination is not listed?",
      a: "Click \"Can't find your destination?\" in the calculator to enter your custom destination and optional landmark, and ask the driver directly on WhatsApp.",
    },
    {
      id: "final",
      icon: Info,
      q:
        lang === "kn"
          ? "ತೋರಿಸಿದ ದರವೇ ಅಂತಿಮವೇ?"
          : "Is the estimated fare final?",
      a:
        lang === "kn"
          ? business.fare_disclaimer_kn
          : business.fare_disclaimer,
    },
  ];

  const allExpanded = faqItems.every((f) => openAccordions[f.id]);

  const toggleAllAccordions = () => {
    const nextState: Record<string, boolean> = {};
    faqItems.forEach((f) => {
      nextState[f.id] = !allExpanded;
    });
    setOpenAccordions(nextState);
  };

  const heroPhoto = driver.vehicle_photo_url || "/images/auto-hero.jpg";

  return (
    <div className="bg-white">
      {/* Compact Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-[#171717] text-white">
        <div className="absolute inset-0 opacity-35">
          <img
            src={heroPhoto}
            alt="Autorickshaw on a local Mudipu road"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FFC928]">
              <span className="inline-block h-3.5 w-1 rounded-full bg-[#FFC928]" />
              <span>{lang === "kn" ? "ದರ ಕ್ಯಾಲ್ಕುಲೇಟರ್" : "Fare Calculator"}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              {lang === "kn"
                ? "ಪ್ರಯಾಣದ ಮೊದಲೇ ಆಟೋ ದರವನ್ನು ತಿಳಿಯಿರಿ."
                : "Know Your Auto Fare Before You Ride."}
            </h1>
            <p className="text-sm sm:text-base text-[#E5E7EB]">
              {lang === "kn"
                ? "ನಿಮ್ಮ ಅಂದಾಜು ಪ್ರಯಾಣದ ದರವನ್ನು ತ್ವರಿತವಾಗಿ ಲೆಕ್ಕಹಾಕಿ ಮತ್ತು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಯೋಜಿಸಿ."
                : "Calculate your estimated travel charges quickly and plan your journey with confidence."}
            </p>
          </div>
        </div>
      </section>

      {/* Main Two-Column Calculator Section */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN: Calculate Your Fare */}
          <div
            ref={formRef}
            className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E5E7EB] pb-3.5">
              <Calculator className="h-5 w-5 text-[#171717]" />
              <h2 className="text-lg font-bold text-[#171717]">
                {lang === "kn" ? "ನಿಮ್ಮ ದರವನ್ನು ಲೆಕ್ಕಹಾಕಿ" : "Calculate Your Fare"}
              </h2>
            </div>

            <form onSubmit={handleCalculateFare} className="space-y-4">
              {/* Trip Type */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTripType("one_way")}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer min-h-[56px]",
                    tripType === "one_way"
                      ? "border-[#FFC928] bg-[#FFC928]/20"
                      : "border-[#E5E7EB] bg-white hover:bg-[#F6F7F8]"
                  )}
                >
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <div className="text-sm font-semibold text-[#171717]">
                      {lang === "kn" ? "ಒನ್ ವೇ" : "One Way"}
                    </div>
                    <div className="text-xs text-[#667085]">
                      Go to destination
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTripType("round_trip")}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer min-h-[56px]",
                    tripType === "round_trip"
                      ? "border-[#FFC928] bg-[#FFC928]/20"
                      : "border-[#E5E7EB] bg-white hover:bg-[#F6F7F8]"
                  )}
                >
                  <RefreshCw className="h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <div className="text-sm font-semibold text-[#171717]">
                      {lang === "kn" ? "ರೌಂಡ್ ಟ್ರಿಪ್" : "Round Trip"}
                    </div>
                    <div className="text-xs text-[#667085]">
                      Go and return (same auto)
                    </div>
                  </div>
                </button>
              </div>

              {/* Pickup + Swap + Destination */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="calc-pickup"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಪಿಕಪ್ ಸ್ಥಳ" : "Pickup Location"}
                  </label>
                  <div className="relative flex items-center">
                    <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-[#171717]" />
                    <select
                      id="calc-pickup"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-base sm:text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    >
                      {pickupOptions.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-center sm:col-span-2 sm:pb-1">
                  <button
                    type="button"
                    onClick={handleSwapLocations}
                    aria-label="Swap pickup and destination"
                    title="Swap locations (if reverse route is supported)"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F6F7F8] text-[#171717] hover:bg-[#FFC928]/30 cursor-pointer"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative sm:col-span-5">
                  <label
                    htmlFor="calc-destination"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಗಮ್ಯಸ್ಥಾನ" : "Destination"}
                  </label>
                  <div className="relative flex items-center">
                    <Navigation className="pointer-events-none absolute left-3 h-4 w-4 text-[#DC2626]" />
                    <input
                      id="calc-destination"
                      type="text"
                      role="combobox"
                      aria-expanded={dropdownOpen}
                      aria-controls="calc-dest-list"
                      autoComplete="off"
                      placeholder="Select or search..."
                      value={destQuery}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setDestQuery(e.target.value);
                        setSelectedDestId("");
                        setDropdownOpen(true);
                      }}
                      className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-9 text-base sm:text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Toggle destinations"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-md text-[#667085] cursor-pointer"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>

                  {dropdownOpen && (
                    <div
                      id="calc-dest-list"
                      role="listbox"
                      className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1 shadow-lg"
                    >
                      {autocompleteOptions.length === 0 ? (
                        <div className="p-3 text-xs text-[#667085]">
                          Destination not listed.{" "}
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              setShowCustomEnquiry(true);
                              setCustomDestText(destQuery);
                            }}
                            className="font-semibold text-[#171717] underline cursor-pointer"
                          >
                            Ask driver on WhatsApp
                          </button>
                        </div>
                      ) : (
                        autocompleteOptions.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setSelectedDestId(d.id);
                              setDestQuery(
                                lang === "kn" && d.name_kn ? d.name_kn : d.name
                              );
                              setDropdownOpen(false);
                              setCalcError(null);
                            }}
                            className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm hover:bg-[#F6F7F8] cursor-pointer"
                          >
                            <div>
                              <div className="font-medium text-[#171717]">
                                {lang === "kn" && d.name_kn ? d.name_kn : d.name}
                              </div>
                              <div className="text-xs text-[#667085]">
                                {d.category?.name ?? "Local"} · {d.road_distance_km} km
                              </div>
                            </div>
                            <span className="font-semibold text-[#171717]">
                              {formatINR(d.computed_fare)}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {swapNotice && (
                <div className="flex items-start justify-between gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <span>{swapNotice}</span>
                  <a
                    href={buildWhatsAppUrl({
                      whatsappNumber: business.whatsapp_number,
                      pickup: selectedDestination?.name || pickupLocation,
                      destination: pickupLocation,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-semibold underline"
                  >
                    Ask Driver
                  </a>
                </div>
              )}

              {/* Ride Date and Time */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="calc-date"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಪ್ರಯಾಣದ ದಿನಾಂಕ" : "Ride Date"}
                  </label>
                  <select
                    id="calc-date"
                    value={dateMode}
                    onChange={(e) =>
                      setDateMode(e.target.value as "today" | "custom")
                    }
                    className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm font-medium text-[#171717]"
                  >
                    <option value="today">Today</option>
                    <option value="custom">Select Future Date</option>
                  </select>
                  {dateMode === "custom" && (
                    <input
                      type="date"
                      min={todayIST}
                      value={rideDate}
                      onChange={(e) => setRideDate(e.target.value)}
                      className="mt-2 h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-base sm:text-sm text-[#171717]"
                    />
                  )}
                </div>

                <div>
                  <label
                    htmlFor="calc-time"
                    className="mb-1 block text-xs font-medium text-[#667085]"
                  >
                    {lang === "kn" ? "ಪಿಕಪ್ ಸಮಯ" : "Pickup Time"}
                  </label>
                  <select
                    id="calc-time"
                    value={timeMode}
                    onChange={(e) =>
                      setTimeMode(e.target.value as "now" | "custom")
                    }
                    className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm font-medium text-[#171717]"
                  >
                    <option value="now">Now</option>
                    <option value="custom">Select Pickup Time</option>
                  </select>
                  {timeMode === "custom" && (
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="mt-2 h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-base sm:text-sm text-[#171717]"
                    />
                  )}
                </div>
              </div>

              {/* Round Trip Options (only when Round Trip is selected) */}
              {tripType === "round_trip" && (
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-4 space-y-3">
                  <div className="text-xs font-semibold text-[#171717]">
                    Round-Trip Option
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
                        Same auto waits and returns with you
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReturnOption("return_later");
                        setWaitingEnabled(false);
                      }}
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
                            min={dateMode === "today" ? todayIST : rideDate}
                            value={returnDate}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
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
                            className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-[#92400E]">
                        Return pickup requires separate driver confirmation. Continuous waiting charges do not apply.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Expandable Additional Ride Options (Collapsed by default) */}
              <div className="rounded-lg border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowAdditionalOptions((s) => !s)}
                  aria-expanded={showAdditionalOptions}
                  className="flex h-12 w-full items-center justify-between px-4 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] cursor-pointer"
                >
                  <span>Additional Ride Options</span>
                  {showAdditionalOptions ? (
                    <ChevronUp className="h-4 w-4 text-[#667085]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#667085]" />
                  )}
                </button>

                {showAdditionalOptions && (
                  <div className="border-t border-[#E5E7EB] p-4 space-y-4 bg-[#F6F7F8]/50">
                    {/* Waiting at Destination */}
                    {!(tripType === "round_trip" && returnOption === "return_later") && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#171717]">
                              Waiting at Destination
                            </div>
                            <div className="text-xs text-[#667085]">
                              For hospital visits, shopping and appointments.
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={waitingEnabled}
                            onClick={() => setWaitingEnabled((w) => !w)}
                            className={cn(
                              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer",
                              waitingEnabled ? "bg-[#FFC928]" : "bg-[#D1D5DB]"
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

                        {waitingEnabled && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                              {[
                                { id: "15", label: "15 min", mins: 15 },
                                { id: "30", label: "30 min", mins: 30 },
                                { id: "60", label: "1 hour", mins: 60 },
                                { id: "120", label: "2 hours", mins: 120 },
                              ].map((opt) => {
                                const fee = computeWaitingPreview(opt.mins);
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() =>
                                      setWaitingPreset(
                                        opt.id as "15" | "30" | "60" | "120"
                                      )
                                    }
                                    className={cn(
                                      "rounded-lg border p-2 text-center cursor-pointer",
                                      waitingPreset === opt.id
                                        ? "border-[#FFC928] bg-[#FFC928]/25 font-semibold"
                                        : "border-[#E5E7EB] bg-white"
                                    )}
                                  >
                                    <div className="text-xs text-[#171717]">
                                      {opt.label}
                                    </div>
                                    <div className="text-[11px] text-[#667085]">
                                      {fee === 0 ? "(Free)" : formatINR(fee)}
                                    </div>
                                  </button>
                                );
                              })}

                              <button
                                type="button"
                                onClick={() => setWaitingPreset("custom")}
                                className={cn(
                                  "rounded-lg border p-2 text-center cursor-pointer",
                                  waitingPreset === "custom"
                                    ? "border-[#FFC928] bg-[#FFC928]/25 font-semibold"
                                    : "border-[#E5E7EB] bg-white"
                                )}
                              >
                                <div className="text-xs text-[#171717]">
                                  Custom
                                </div>
                                <div className="text-[11px] text-[#667085]">
                                  Enter min
                                </div>
                              </button>
                            </div>

                            {waitingPreset === "custom" && (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={5}
                                  max={720}
                                  value={customWaitingMinutes}
                                  onChange={(e) =>
                                    setCustomWaitingMinutes(e.target.value)
                                  }
                                  className="h-10 w-28 rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                                />
                                <span className="text-xs text-[#667085]">
                                  minutes (Est.{" "}
                                  {formatINR(
                                    computeWaitingPreview(effectiveWaitingMinutes)
                                  )}
                                  )
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Additional Stop */}
                    <div className="border-t border-[#E5E7EB] pt-3">
                      <button
                        type="button"
                        onClick={() => setShowStopSelector((s) => !s)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add an Additional Stop (Optional)</span>
                      </button>

                      {showStopSelector && (
                        <div className="mt-2 space-y-2">
                          <select
                            value={additionalStopId}
                            onChange={(e) => setAdditionalStopId(e.target.value)}
                            className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                          >
                            <option value="">No additional stop</option>
                            {destinations.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                          {additionalStopId &&
                            (fareSettings.additional_stop_charge ?? 0) <= 0 && (
                              <p className="text-xs text-[#92400E]">
                                Contact the driver for a customized fare with this intermediate stop.
                              </p>
                            )}
                        </div>
                      )}
                    </div>

                    {/* Pickup Landmark & Special Instructions */}
                    <div className="grid grid-cols-1 gap-3 border-t border-[#E5E7EB] pt-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#667085]">
                          Pickup Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={pickupLandmark}
                          onChange={(e) => setPickupLandmark(e.target.value)}
                          placeholder="e.g. Near Bus Stop"
                          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#667085]">
                          Special Instructions (Optional)
                        </label>
                        <input
                          type="text"
                          value={specialInstructions}
                          onChange={(e) => setSpecialInstructions(e.target.value)}
                          placeholder="e.g. Extra luggage"
                          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {calcError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{calcError}</span>
                </div>
              )}

              {/* Primary Calculate Fare Button */}
              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={calcLoading}
                className="w-full"
              >
                {calcLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Calculator className="h-4 w-4" />
                )}
                <span>
                  {lang === "kn" ? "ದರ ಲೆಕ್ಕಹಾಕಿ" : "Calculate Fare"}
                </span>
              </Button>
            </form>

            {/* Custom Destination Toggle */}
            <div className="border-t border-[#E5E7EB] pt-3">
              <button
                type="button"
                onClick={() => setShowCustomEnquiry((v) => !v)}
                className="text-xs font-semibold text-[#667085] hover:text-[#171717] underline cursor-pointer"
              >
                Can&apos;t find your destination?
              </button>

              {showCustomEnquiry && (
                <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-3.5 space-y-2.5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={customDestText}
                      onChange={(e) => setCustomDestText(e.target.value)}
                      placeholder="Enter custom destination"
                      className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                    />
                    <input
                      type="text"
                      value={customLandmarkText}
                      onChange={(e) => setCustomLandmarkText(e.target.value)}
                      placeholder="Optional landmark"
                      className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                    />
                  </div>
                  <a
                    href={buildWhatsAppUrl({
                      whatsappNumber: business.whatsapp_number,
                      pickup: pickupLocation,
                      destination: customDestText.trim() || "Custom Destination",
                      landmark: customLandmarkText.trim() || undefined,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#168A43] px-4 text-sm font-semibold text-white hover:bg-[#147438]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Get Fare on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Estimated Fare */}
          <div
            ref={resultRef}
            className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white overflow-hidden shadow-xs"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E5E7EB] bg-[#FFF8DF] px-5 py-4">
              <ArrowLeftRight className="h-4 w-4 text-[#171717]" />
              <h2 className="text-lg font-bold text-[#171717]">
                {lang === "kn" ? "ಅಂದಾಜು ದರ" : "Estimated Fare"}
              </h2>
            </div>

            {!activeCalcResult ? (
              <div className="p-6 sm:p-8 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F7F8] text-[#667085]">
                  <Navigation className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#171717]">
                  Select a destination to calculate
                </h3>
                <p className="text-xs leading-relaxed text-[#667085]">
                  Choose your pickup, destination, and trip type on the left, then click{" "}
                  <strong className="text-[#171717]">Calculate Fare</strong> to view the itemized estimate.
                </p>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <div>
                  <div className="text-base font-bold text-[#171717]">
                    {activeCalcResult.snapshotPickup} →{" "}
                    {lang === "kn" && activeCalcResult.destination.name_kn
                      ? activeCalcResult.destination.name_kn
                      : activeCalcResult.destination.name}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#667085]">
                    <span>
                      Trip:{" "}
                      <strong className="text-[#171717]">
                        {activeCalcResult.fare.tripType === "round_trip"
                          ? activeCalcResult.fare.returnOption === "return_later"
                            ? "Round Trip (Return Later)"
                            : "Round Trip (Wait & Return)"
                          : "One Way"}
                      </strong>
                    </span>
                    <span>
                      Distance:{" "}
                      <strong className="text-[#171717]">
                        Approx. {activeCalcResult.destination.road_distance_km} km
                      </strong>
                    </span>
                    <span>
                      {activeCalcResult.snapshotDate} · {activeCalcResult.snapshotTime}
                    </span>
                  </div>
                </div>

                {/* Fare Breakdown (only non-zero relevant rows) */}
                <div className="space-y-2 border-t border-[#E5E7EB] pt-3 text-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                    Fare Breakdown
                  </div>

                  <div className="flex justify-between text-[#171717]">
                    <span className="text-[#667085]">
                      {activeCalcResult.fare.pricingMethod === "fixed"
                        ? "Fixed Route Fare"
                        : `Base Fare (up to ${fareSettings.minimum_fare_distance_km} km)`}
                    </span>
                    <span className="font-semibold">
                      {formatINR(activeCalcResult.fare.baseFareComponent)}
                    </span>
                  </div>

                  {activeCalcResult.fare.extraDistanceCharge > 0 && (
                    <div className="flex justify-between text-[#171717]">
                      <span className="text-[#667085]">
                        Additional Distance ({activeCalcResult.fare.extraDistanceKm} km × ₹
                        {fareSettings.per_km_rate})
                      </span>
                      <span className="font-semibold">
                        {formatINR(activeCalcResult.fare.extraDistanceCharge)}
                      </span>
                    </div>
                  )}

                  {activeCalcResult.fare.returnFare > 0 && (
                    <div className="flex justify-between text-[#171717]">
                      <span className="text-[#667085]">
                        Return Fare
                        {activeCalcResult.fare.returnOption === "return_later"
                          ? ` (${returnDate} ${returnTime})`
                          : ""}
                      </span>
                      <span className="font-semibold">
                        {formatINR(activeCalcResult.fare.returnFare)}
                      </span>
                    </div>
                  )}

                  {activeCalcResult.fare.waitingCharge > 0 && (
                    <div className="flex justify-between text-[#171717]">
                      <span className="text-[#667085]">
                        Waiting Charge ({effectiveWaitingMinutes} min)
                      </span>
                      <span className="font-semibold">
                        {formatINR(activeCalcResult.fare.waitingCharge)}
                      </span>
                    </div>
                  )}

                  {activeCalcResult.fare.additionalStopsCharge > 0 && (
                    <div className="flex justify-between text-[#171717]">
                      <span className="text-[#667085]">Additional Stop</span>
                      <span className="font-semibold">
                        {formatINR(activeCalcResult.fare.additionalStopsCharge)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Highlighted Total */}
                <div className="flex items-center justify-between rounded-lg bg-[#FFF8DF] border border-[#FFC928]/60 px-4 py-3">
                  <span className="text-sm font-bold text-[#171717]">
                    Estimated Total
                  </span>
                  <span className="text-2xl font-bold text-[#171717]">
                    {formatINR(activeCalcResult.fare.estimatedFare)}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[#667085] rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-2.5">
                  Final fare and availability will be confirmed by the driver. Applicable regulated or metered fares take precedence.
                </p>

                {/* Customer Contact Actions */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={buildWhatsAppUrl({
                      whatsappNumber: business.whatsapp_number,
                      pickup: activeCalcResult.snapshotPickup,
                      destination: activeCalcResult.destination.name,
                      distanceKm: activeCalcResult.destination.road_distance_km,
                      estimatedFare: activeCalcResult.fare.estimatedFare,
                      tripType,
                      rideDate: activeCalcResult.snapshotDate,
                      pickupTime: activeCalcResult.snapshotTime,
                      waitingLabel: waitingEnabled
                        ? `${effectiveWaitingMinutes} minutes`
                        : undefined,
                      returnOptionLabel:
                        tripType === "round_trip"
                          ? returnOption === "return_later"
                            ? `Return Later (${returnDate} ${returnTime})`
                            : "Wait & Return"
                          : undefined,
                      landmark: pickupLandmark || undefined,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-4 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Request on WhatsApp</span>
                  </a>

                  <a
                    href={buildTelHref(business.primary_phone)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Driver</span>
                  </a>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      formRef.current?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#171717] hover:bg-[#F6F7F8] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Modify Journey</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAdvanceForm((v) => !v)}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-4 text-xs font-semibold text-[#171717] hover:bg-[#E5E7EB]/60 cursor-pointer"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Submit Advance Request</span>
                  </button>
                </div>

                {showAdvanceForm && (
                  <form
                    onSubmit={handleAdvanceSubmit}
                    className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-4 space-y-3"
                  >
                    <div className="text-xs font-bold text-[#171717]">
                      Advance Ride Request (Pending Confirmation)
                    </div>
                    <input
                      type="text"
                      required
                      value={advName}
                      onChange={(e) => setAdvName(e.target.value)}
                      placeholder="Your Name *"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={advPhone}
                      onChange={(e) => setAdvPhone(e.target.value)}
                      placeholder="10-digit Phone Number *"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base sm:text-sm"
                    />
                    {advFeedback && (
                      <div
                        className={cn(
                          "flex items-start gap-2 rounded-lg border p-2.5 text-xs",
                          advFeedback.type === "success"
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-red-200 bg-red-50 text-red-700"
                        )}
                      >
                        {advFeedback.type === "success" ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0" />
                        )}
                        <span>{advFeedback.message}</span>
                      </div>
                    )}
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={advSubmitting}
                      className="w-full"
                    >
                      {advSubmitting && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>Submit Ride Request</span>
                    </Button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-Item Summary Strip */}
      <section className="mx-auto max-w-[1440px] px-4 py-2 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4">
          {[
            {
              icon: Route,
              title: "How Fares Work",
              desc: "Based on distance & set rates",
            },
            {
              icon: Hourglass,
              title: "Waiting Charges",
              desc: `First ${fareSettings.waiting_free_minutes ?? 15} min free`,
            },
            {
              icon: RefreshCw,
              title: "Round Trips",
              desc: "Wait & Return or Return Later",
            },
            {
              icon: Calendar,
              title: "Advance Booking",
              desc: "Request rides for a future date",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3 p-1.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF8DF] border border-[#FFC928]/40 text-[#171717]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#171717]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#667085]">{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Important Information Accordions */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#171717]" />
            <h2 className="text-lg font-bold text-[#171717]">
              Important Information
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleAllAccordions}
            className="text-xs font-semibold text-[#667085] hover:text-[#171717] cursor-pointer"
          >
            {allExpanded ? "Collapse All" : "Expand All"}
          </button>
        </div>

        <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {faqItems.map((item) => {
            const Icon = item.icon;
            const isOpen = Boolean(openAccordions[item.id]);
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenAccordions((prev) => ({
                      ...prev,
                      [item.id]: !prev[item.id],
                    }))
                  }
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#F6F7F8] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-[#667085]" />
                    <span className="text-sm font-semibold text-[#171717]">
                      {item.q}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#667085]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#667085]" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pl-11 text-xs sm:text-sm leading-relaxed text-[#667085]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
