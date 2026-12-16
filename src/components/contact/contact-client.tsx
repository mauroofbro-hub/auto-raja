"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowRight,
  Calculator,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  Languages,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  User,
  UserPlus,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { AvailabilityBadge } from "@/components/ui/availability-badge";
import {
  buildTelHref,
  buildVCardContent,
  buildWhatsAppUrl,
} from "@/lib/utils";
import type { DestinationWithFare } from "@/lib/data/public-data";
import type {
  AvailabilityStatusRecord,
  BusinessSettings,
  DriverProfile,
  ServiceArea,
} from "@/types/database";

interface ContactClientProps {
  business: BusinessSettings;
  driver: DriverProfile;
  availability: AvailabilityStatusRecord;
  serviceAreas: ServiceArea[];
  destinations: DestinationWithFare[];
  configuredSiteUrl?: string | null;
}

export function ContactClient({
  business,
  driver,
  availability,
  serviceAreas,
  destinations,
  configuredSiteUrl,
}: ContactClientProps) {
  const { lang } = useLanguage();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const driverName =
    lang === "kn" && driver.name_kn ? driver.name_kn : driver.name;
  const workingHours =
    lang === "kn" && business.business_hours_kn
      ? business.business_hours_kn
      : business.business_hours;

  const rawPublicUrl =
    business.public_website_url || configuredSiteUrl || "";
  const isValidProductionUrl =
    Boolean(rawPublicUrl) &&
    !rawPublicUrl.includes("localhost") &&
    !rawPublicUrl.includes("127.0.0.1");

  useEffect(() => {
    if (!isValidProductionUrl) return;
    let cancelled = false;
    QRCode.toDataURL(rawPublicUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#171717",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [rawPublicUrl, isValidProductionUrl]);

  const showToast = (msg: string) => {
    setShareFeedback(msg);
    setTimeout(() => setShareFeedback(null), 3500);
  };

  const handleSaveVCard = () => {
    const vcf = buildVCardContent({
      driverName: driver.name,
      businessName: business.brand_name,
      phone: business.primary_phone,
      websiteUrl: isValidProductionUrl ? rawPublicUrl : undefined,
    });
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "namma-auto-mudipu.vcf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Driver contact (.vcf) downloaded.");
  };

  const handleShareContact = async () => {
    const text = `${driver.name} — ${business.brand_name}\nPhone: ${business.primary_phone}${
      isValidProductionUrl ? `\nWebsite: ${rawPublicUrl}` : ""
    }`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: business.brand_name,
          text,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast("Driver contact copied to clipboard.");
    } catch {
      showToast("Phone: " + business.primary_phone);
    }
  };

  const handleShareWebsite = async () => {
    const shareUrl = isValidProductionUrl
      ? rawPublicUrl
      : typeof window !== "undefined"
      ? window.location.origin
      : "";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: business.brand_name,
          text: "Check auto fares and contact your local Mudipu auto driver directly.",
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Website link copied to clipboard.");
    } catch {
      showToast("Share link: " + shareUrl);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "namma-auto-mudipu-qr.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const whatsappHref = buildWhatsAppUrl({
    whatsappNumber: business.whatsapp_number,
    pickup: business.default_pickup_name,
    destination: "Local Ride",
  });

  const vehiclePhoto = driver.vehicle_photo_url || "/images/auto-hero.jpg";

  return (
    <div className="bg-white">
      {/* 2. HERO SECTION (380-420px desktop, clear right-side vehicle, left text overlay, yellow corner accent) */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-[#1F2421] text-white">
        <div className="mx-auto max-w-[1440px]">
          <div className="relative grid min-h-[340px] lg:min-h-[400px] grid-cols-1 lg:grid-cols-12 items-center">
            {/* Background / Right Vehicle Image */}
            <div className="relative h-56 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[58%] order-2 lg:order-none">
              <img
                src={vehiclePhoto}
                alt="Namma Auto Mudipu autorickshaw"
                className="h-full w-full object-cover object-center"
              />
              {/* Left-side soft blend so text remains crisp without darkening the vehicle */}
              <div className="hidden lg:block absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#1F2421] to-transparent" />
              {/* Yellow diagonal corner accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-20 w-28 bg-[#FFC928]"
                style={{ clipPath: "polygon(100% 0, 0% 100%, 100% 100%)" }}
              />
            </div>

            {/* Left Text Content */}
            <div className="animate-enter relative z-10 lg:col-span-7 px-4 py-8 sm:px-8 lg:px-12 lg:py-12 space-y-5 order-1 lg:order-none">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F3F4F6]">
                <span className="inline-block h-4 w-1 rounded-full bg-[#FFC928]" />
                <span>{lang === "kn" ? "ಸಂಪರ್ಕಿಸಿ" : "Contact Us"}</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-[60px] lg:leading-[1.08]">
                  {lang === "kn" ? "ಆಟೋ ಬೇಕೇ?" : "Need an Auto?"}
                </h1>
                <p className="max-w-lg text-base sm:text-xl lg:text-[21px] leading-snug text-[#E5E7EB]">
                  {lang === "kn"
                    ? "ಮುಡಿಪುವಿನಲ್ಲಿರುವ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ."
                    : "Connect directly with your local auto driver in Mudipu."}
                </p>
              </div>

              <div className="pt-1">
                <AvailabilityBadge availability={availability} darkSurface />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRIMARY CONTACT ACTION CARDS (3 equal columns, ~24px padding, 16px radius, 48-56px buttons) */}
      <section className="animate-enter-delay-1 mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* CALL DRIVER */}
          <div className="group flex flex-col justify-between rounded-2xl border border-[#FDE68A] bg-[#FFFDF5] p-6 space-y-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFC928]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF0C7] text-[#171717] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-[22px] font-bold leading-tight text-[#171717]">
                  {lang === "kn" ? "ಚಾಲಕರಿಗೆ ಕರೆ" : "Call Driver"}
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  {lang === "kn"
                    ? "ಈಗಲೇ ಆಟೋ ಬೇಕೇ?"
                    : "Need an auto right now?"}
                </p>
              </div>
            </div>
            <a
              href={buildTelHref(business.primary_phone)}
              className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#FFC928] border border-[#E6B21A] px-5 text-base font-semibold text-[#171717] hover:bg-[#F0B814] transition-colors"
            >
              <Phone className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
              <span>{lang === "kn" ? "ಈಗಲೇ ಕರೆ ಮಾಡಿ" : "Call Now"}</span>
            </a>
          </div>

          {/* WHATSAPP */}
          <div className="group flex flex-col justify-between rounded-2xl border border-[#BBF7D0] bg-[#F4FBF7] p-6 space-y-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#168A43]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#168A43] transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-[22px] font-bold leading-tight text-[#171717]">
                  {lang === "kn" ? "ವಾಟ್ಸಾಪ್" : "WhatsApp"}
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  {lang === "kn"
                    ? "ನಿಮ್ಮ ಪಿಕಪ್ ಸ್ಥಳ ಅಥವಾ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ."
                    : "Share your pickup location or ride details."}
                </p>
              </div>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#168A43] px-5 text-base font-semibold text-white hover:bg-[#147438] transition-colors"
            >
              <MessageCircle className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
              <span>{lang === "kn" ? "ವಾಟ್ಸಾಪ್ ಸಂದೇಶ" : "Message Now"}</span>
            </a>
          </div>

          {/* SAVE CONTACT */}
          <div className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 space-y-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#171717]/40">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF0C7] text-[#B45309] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                <UserPlus className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-[22px] font-bold leading-tight text-[#171717]">
                  {lang === "kn" ? "ಸಂಪರ್ಕ ಉಳಿಸಿ" : "Save Contact"}
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  {lang === "kn"
                    ? "ಮುಂದಿನ ಪ್ರಯಾಣಕ್ಕಾಗಿ ಚಾಲಕರ ಸಂಖ್ಯೆ ಉಳಿಸಿ."
                    : "Keep your local driver's number for your next ride."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveVCard}
              className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-5 text-base font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors cursor-pointer"
            >
              <Download className="h-5 w-5 transition-transform duration-200 group-hover:translate-y-0.5" />
              <span>
                {lang === "kn" ? "ಸಂಖ್ಯೆ ಉಳಿಸಿ (vCard)" : "Save Number (vCard)"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. DRIVER PROFILE + 5. PLAN YOUR RIDE + 6. SERVICE AREAS */}
      <section className="animate-enter-delay-2 mx-auto max-w-[1440px] px-4 py-2 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Left: Driver Profile Card (~43% image / ~57% details) */}
          <div className="lg:col-span-6 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 flex">
            <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-12 items-stretch">
              {/* ~43% Photo Column */}
              <div className="sm:col-span-5 flex">
                {driver.photo_url ? (
                  <img
                    src={driver.photo_url}
                    alt={driverName}
                    loading="lazy"
                    className="h-full min-h-[280px] w-full rounded-xl border border-[#E5E7EB] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] text-[#667085]">
                    <User className="h-16 w-16" />
                  </div>
                )}
              </div>

              {/* ~57% Details Column */}
              <div className="sm:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-[#171717]">
                      {lang === "kn"
                        ? "ನಿಮ್ಮ ಸ್ಥಳೀಯ ಚಾಲಕರು"
                        : "Meet Your Local Driver"}
                    </h2>
                    <p className="mt-1 text-sm text-[#667085]">
                      Based in Mudipu, helping passengers with local rides.
                    </p>
                  </div>

                  <div className="space-y-3 text-sm">
                    {driverName && (
                      <div className="flex items-start gap-3">
                        <User className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                        <div>
                          <div className="text-xs text-[#667085]">
                            Driver Name
                          </div>
                          <div className="text-base font-semibold text-[#171717]">
                            {driverName}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                      <div>
                        <div className="text-xs text-[#667085]">Based In</div>
                        <div className="text-base font-semibold text-[#171717]">
                          Mudipu, Mangalore
                        </div>
                      </div>
                    </div>

                    {driver.languages.length > 0 && (
                      <div className="flex items-start gap-3">
                        <Languages className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                        <div>
                          <div className="text-xs text-[#667085]">
                            Languages
                          </div>
                          <div className="text-base font-semibold text-[#171717]">
                            {driver.languages.join(", ")}
                          </div>
                        </div>
                      </div>
                    )}

                    {workingHours && (
                      <div className="flex items-start gap-3">
                        <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                        <div>
                          <div className="text-xs text-[#667085]">
                            Working Hours
                          </div>
                          <div className="text-base font-semibold text-[#171717]">
                            {workingHours}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Link
                  href="/about"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#FFC928] bg-[#FFFDF5] px-4 text-base font-semibold text-[#171717] hover:bg-[#FFC928]/25 transition-colors"
                >
                  <span>View Full Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Plan Your Ride + Our Service Areas */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            {/* 5. Plan Your Ride */}
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFDF5] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF0C7] text-[#B45309]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[22px] font-bold text-[#171717]">
                    Plan Your Ride
                  </h2>
                  <p className="text-sm text-[#667085]">
                    Check fares or plan a ride in advance.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href="/fare-calculator"
                  className="group flex min-h-[64px] items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 hover:border-[#171717] transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <Calculator className="h-5 w-5 text-[#171717] transition-transform duration-200 group-hover:scale-110" />
                    <div>
                      <div className="text-base font-semibold text-[#171717]">
                        Check Your Fare
                      </div>
                      <div className="text-xs sm:text-sm text-[#667085]">
                        Know the estimated fare before you ride.
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#667085] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/destinations"
                  className="group flex min-h-[64px] items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 hover:border-[#171717] transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <Calendar className="h-5 w-5 text-[#FFC928] transition-transform duration-200 group-hover:scale-110" />
                    <div>
                      <div className="text-base font-semibold text-[#171717]">
                        Schedule a Ride
                      </div>
                      <div className="text-xs sm:text-sm text-[#667085]">
                        Book an auto for a future date and time.
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#667085] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* 6. Our Service Areas */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF0C7] text-[#B45309]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-[22px] font-bold text-[#171717]">
                      Our Service Areas
                    </h2>
                    <p className="text-sm text-[#667085]">
                      We operate from Mudipu to nearby areas including:
                    </p>
                  </div>
                </div>

                {business.auto_stand_maps_url && (
                  <a
                    href={business.auto_stand_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] underline shrink-0"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {serviceAreas.map((area) => {
                  const matched = destinations.find(
                    (d) => d.name.toLowerCase() === area.name.toLowerCase()
                  );
                  const label =
                    lang === "kn" && area.name_kn ? area.name_kn : area.name;
                  return (
                    <Link
                      key={area.id}
                      href={
                        matched
                          ? `/destinations/${matched.slug}`
                          : "/destinations"
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FFFDF5] border border-[#FDE68A] px-3.5 text-sm font-medium text-[#171717] hover:bg-[#FFC928]/25 transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <Link
                  href="/destinations"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:underline"
                >
                  <span>View All Destinations</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SHARE AND SAVE SECTION (3-column cream banner; QR hidden if production URL unconfigured) */}
      <section className="animate-enter-delay-3 mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-2xl border border-[#FDE68A] bg-[#FFFDF5] p-6 sm:p-8">
          {/* Restrained decorative yellow curve */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-[#FFC928]/15"
          />

          <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 inline-block h-7 w-1 shrink-0 rounded-full bg-[#FFC928]" />
                <h2 className="text-[26px] sm:text-[28px] font-bold leading-tight text-[#171717]">
                  Keep Your Local Auto Just a Tap Away
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#667085] pl-3.5">
                Save, share and spread the word with your friends and family.
              </p>
              {shareFeedback && (
                <div className="ml-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-1.5 text-xs font-medium text-[#15803D]">
                  <Check className="h-3.5 w-3.5" />
                  <span>{shareFeedback}</span>
                </div>
              )}
            </div>

            {/* Centre: QR Code (Hidden cleanly when production URL not configured) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              {qrDataUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                    <img
                      src={qrDataUrl}
                      alt="Scan to open Namma Auto Mudipu website"
                      className="h-36 w-36"
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#171717]">
                    Scan to Open Website
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#667085] hover:text-[#171717] underline cursor-pointer"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download QR</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Right: 3 Action Rows */}
            <div className="lg:col-span-4 space-y-3">
              <button
                type="button"
                onClick={handleSaveVCard}
                className="group flex h-12 w-full items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm sm:text-base font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3">
                  <UserPlus className="h-4 w-4 text-[#B45309] transition-transform duration-200 group-hover:scale-110" />
                  <span>Save Driver Contact</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#667085] transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={handleShareContact}
                className="group flex h-12 w-full items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm sm:text-base font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3">
                  <Share2 className="h-4 w-4 text-[#B45309] transition-transform duration-200 group-hover:scale-110" />
                  <span>Share Driver Contact</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#667085] transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={handleShareWebsite}
                className="group flex h-12 w-full items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm sm:text-base font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3">
                  <ExternalLink className="h-4 w-4 text-[#B45309] transition-transform duration-200 group-hover:scale-110" />
                  <span>Share Website</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#667085] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BOTTOM DARK CHARCOAL CONTACT BANNER */}
      <section className="animate-enter-delay-4 mx-auto max-w-[1440px] px-4 pb-10 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 rounded-2xl bg-[#1F2421] p-6 sm:px-8 sm:py-6 text-white md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFC928] text-[#171717]">
              <Phone className="h-5 w-5" />
            </div>
            <div className="border-l border-[#374151] pl-4">
              <h2 className="text-xl sm:text-2xl font-bold">
                {lang === "kn" ? "ಈಗಲೇ ಆಟೋ ಬೇಕೇ?" : "Need a Ride Now?"}
              </h2>
              <p className="text-sm text-[#D1D5DB]">
                Call or message your local driver instantly.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={buildTelHref(business.primary_phone)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FFC928] px-6 text-base font-semibold text-[#171717] hover:bg-[#F0B814] transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>Call Auto</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#168A43] px-6 text-base font-semibold text-white hover:bg-[#147438] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
