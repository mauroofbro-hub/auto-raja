"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Car,
  Clock,
  Coins,
  Compass,
  Languages,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildTelHref, buildWhatsAppUrl, cn } from "@/lib/utils";
import type { DestinationWithFare } from "@/lib/data/public-data";
import type {
  BusinessSettings,
  CustomerReview,
  DriverProfile,
  ServiceArea,
  VehiclePhoto,
  WebsiteContent,
  WhyChooseItem,
} from "@/types/database";

const FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "map-pin": MapPin,
  coins: Coins,
  phone: Phone,
  calendar: Calendar,
  compass: Compass,
  "shield-check": ShieldCheck,
  car: Car,
};

const DEFAULT_WHY_CHOOSE: WhyChooseItem[] = [
  {
    id: "local-knowledge",
    title: "Local Knowledge",
    title_kn: "ಸ್ಥಳೀಯ ಪರಿಚಯ",
    description: "Familiar with Mudipu and nearby destinations.",
    description_kn: "ಮುಡಿಪು ಮತ್ತು ಹತ್ತಿರದ ಸ್ಥಳಗಳ ಸಂಪೂರ್ಣ ಪರಿಚಯ.",
    icon_name: "map-pin",
    is_visible: true,
  },
  {
    id: "transparent-fares",
    title: "Transparent Fares",
    title_kn: "ಪಾರದರ್ಶಕ ದರ",
    description: "Check estimated travel charges before requesting a ride.",
    description_kn: "ಪ್ರಯಾಣದ ಮೊದಲೇ ಅಂದಾಜು ದರವನ್ನು ಪರಿಶೀಲಿಸಿ.",
    icon_name: "coins",
    is_visible: true,
  },
  {
    id: "direct-communication",
    title: "Direct Communication",
    title_kn: "ನೇರ ಸಂಪರ್ಕ",
    description: "Connect directly with your local auto driver.",
    description_kn: "ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರೊಂದಿಗೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ.",
    icon_name: "phone",
    is_visible: true,
  },
  {
    id: "flexible-journeys",
    title: "Flexible Journeys",
    title_kn: "ಅನುಕೂಲಕರ ಪ್ರಯಾಣ",
    description: "Request one-way rides, return trips, waiting services and advance rides.",
    description_kn: "ಒನ್ ವೇ, ರೌಂಡ್ ಟ್ರಿಪ್, ಕಾಯುವಿಕೆ ಮತ್ತು ಮುಂಗಡ ಬುಕಿಂಗ್ ಸೌಲಭ್ಯ.",
    icon_name: "calendar",
    is_visible: true,
  },
];

interface AboutClientProps {
  business: BusinessSettings;
  driver: DriverProfile;
  content: WebsiteContent;
  serviceAreas: ServiceArea[];
  destinations: DestinationWithFare[];
  reviews: CustomerReview[];
  vehiclePhotos: VehiclePhoto[];
}

export function AboutClient({
  business,
  driver,
  content,
  serviceAreas,
  destinations,
  reviews,
  vehiclePhotos,
}: AboutClientProps) {
  const { lang } = useLanguage();

  const driverName =
    lang === "kn" && driver.name_kn ? driver.name_kn : driver.name;
  const driverBio =
    lang === "kn" && driver.bio_kn ? driver.bio_kn : driver.bio;
  const driverExp =
    lang === "kn" && driver.experience_text_kn
      ? driver.experience_text_kn
      : driver.experience_text;
  const workingHours =
    lang === "kn" && business.business_hours_kn
      ? business.business_hours_kn
      : business.business_hours;

  const storyHeading =
    lang === "kn" && content.about_heading_kn
      ? content.about_heading_kn
      : "Our Story";
  const storyBody =
    lang === "kn" && content.about_body_kn
      ? content.about_body_kn
      : content.about_body;

  const whyChooseList = (
    content.about_why_choose && content.about_why_choose.length > 0
      ? content.about_why_choose
      : DEFAULT_WHY_CHOOSE
  ).filter((item) => item.is_visible !== false);

  const heroImageUrl = content.about_hero_image_url || null;
  const storyImageUrl =
    content.about_story_image_url ||
    driver.vehicle_photo_url ||
    "/images/auto-hero.jpg";

  const specs = content.about_vehicle_specs;
  const hasConfirmedSpecs = Boolean(
    specs &&
      (specs.vehicle_type ||
        specs.passenger_capacity ||
        specs.fuel_type ||
        specs.facilities)
  );

  const generalWhatsAppHref = buildWhatsAppUrl({
    whatsappNumber: business.whatsapp_number,
    pickup: business.default_pickup_name,
    destination: "Local Ride Enquiry",
  });

  const areaNamesText = serviceAreas
    .map((a) => (lang === "kn" && a.name_kn ? a.name_kn : a.name))
    .join(", ");

  return (
    <div className="bg-white">
      {/* 5. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-[#171717] text-white">
        {heroImageUrl && (
          <div className="absolute inset-0">
            <img
              src={heroImageUrl}
              alt="Local auto driver in Mudipu"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/90 via-[#171717]/70 to-[#171717]/20" />
          </div>
        )}

        <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FFC928]">
              <span className="inline-block h-3.5 w-1 rounded-full bg-[#FFC928]" />
              <span>{lang === "kn" ? "ನಮ್ಮ ಬಗ್ಗೆ" : "About Us"}</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
                {lang === "kn" ? (
                  <>
                    ನಿಮ್ಮ ಸ್ಥಳೀಯ ಚಾಲಕ.
                    <br />
                    ನಿಮ್ಮ ನಂಬಿಕಸ್ಥ ಪ್ರಯಾಣ.
                  </>
                ) : (
                  <>
                    Your Local Driver.
                    <br />
                    Your Trusted Ride.
                  </>
                )}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#E5E7EB]">
                {lang === "kn"
                  ? "ಮುಡಿಪು ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಪ್ರದೇಶಗಳಿಗೆ ಸುಲಭ ಆಟೋ ಸೇವೆ, ಪಾರದರ್ಶಕ ಅಂದಾಜು ದರಗಳು ಮತ್ತು ನೇರ ಸಂಪರ್ಕ."
                  : "Connecting Mudipu and nearby communities with convenient local autorickshaw services, transparent fare estimates and direct ride enquiries."}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center pt-1">
              <Link
                href="/destinations"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 text-sm font-semibold text-[#171717] hover:bg-[#F0B814] transition-colors"
              >
                <MapPin className="h-4 w-4" />
                <span>
                  {lang === "kn" ? "ಸ್ಥಳಗಳನ್ನು ನೋಡಿ" : "Explore Destinations"}
                </span>
              </Link>

              <a
                href={buildTelHref(business.primary_phone)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>
                  {lang === "kn" ? "ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ" : "Contact Driver"}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. MEET YOUR DRIVER SECTION */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-7 shadow-xs">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left: Driver Photo */}
            <div className="lg:col-span-3 flex justify-center lg:justify-start">
              {driver.photo_url ? (
                <img
                  src={driver.photo_url}
                  alt={driverName}
                  className="h-52 w-52 rounded-xl border border-[#E5E7EB] object-cover object-top"
                />
              ) : (
                <div className="flex h-52 w-52 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] text-[#667085]">
                  <User className="h-16 w-16" />
                </div>
              )}
            </div>

            {/* Centre: Dynamic Driver Info */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  {lang === "kn" ? "ನಿಮ್ಮ ಚಾಲಕರನ್ನು ಭೇಟಿ ಮಾಡಿ" : "Meet Your Driver"}
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  {driverBio ||
                    "Your local auto driver in Mudipu, helping passengers plan everyday journeys and connect directly for ride enquiries."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1 text-sm">
                {/* Driver Name */}
                {driverName && (
                  <div className="flex items-start gap-2.5">
                    <User className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                    <div>
                      <div className="text-xs text-[#667085]">
                        {lang === "kn" ? "ಹೆಸರು" : "Name"}
                      </div>
                      <div className="font-semibold text-[#171717]">
                        {driverName}
                      </div>
                    </div>
                  </div>
                )}

                {/* Driving Experience (only if configured & enabled) */}
                {driverExp && driver.show_experience !== false && (
                  <div className="flex items-start gap-2.5">
                    <Car className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                    <div>
                      <div className="text-xs text-[#667085]">
                        {lang === "kn" ? "ಅನುಭವ" : "Driving Experience"}
                      </div>
                      <div className="font-semibold text-[#171717]">
                        {driverExp}
                      </div>
                    </div>
                  </div>
                )}

                {/* Languages (only if configured & enabled) */}
                {driver.languages.length > 0 && driver.show_languages !== false && (
                  <div className="flex items-start gap-2.5">
                    <Languages className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                    <div>
                      <div className="text-xs text-[#667085]">
                        {lang === "kn" ? "ಭಾಷೆಗಳು" : "Languages"}
                      </div>
                      <div className="font-semibold text-[#171717]">
                        {driver.languages.join(", ")}
                      </div>
                    </div>
                  </div>
                )}

                {/* Service Areas */}
                {areaNamesText && (
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                    <div>
                      <div className="text-xs text-[#667085]">
                        {lang === "kn" ? "ಸೇವಾ ಪ್ರದೇಶಗಳು" : "Service Areas"}
                      </div>
                      <div className="font-semibold text-[#171717]">
                        {areaNamesText}
                      </div>
                    </div>
                  </div>
                )}

                {/* Working Hours (only if configured & enabled) */}
                {workingHours && driver.show_working_hours !== false && (
                  <div className="flex items-start gap-2.5 sm:col-span-2">
                    <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#667085]" />
                    <div>
                      <div className="text-xs text-[#667085]">
                        {lang === "kn" ? "ಕೆಲಸದ ಸಮಯ" : "Working Hours"}
                      </div>
                      <div className="font-semibold text-[#171717]">
                        {workingHours}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Call & WhatsApp Actions */}
            <div className="lg:col-span-3 flex flex-col gap-3">
              <a
                href={buildTelHref(business.primary_phone)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>{lang === "kn" ? "ಚಾಲಕರಿಗೆ ಕರೆ" : "Call Driver"}</span>
              </a>

              <a
                href={generalWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-4 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  {lang === "kn" ? "ವಾಟ್ಸಾಪ್ ಸಂದೇಶ" : "Message on WhatsApp"}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR STORY SECTION */}
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-6 w-1 rounded-full bg-[#FFC928]" />
              <h2 className="text-2xl font-bold text-[#171717]">
                {storyHeading}
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[#667085]">
              <p>
                {storyBody ||
                  "Namma Auto Mudipu is a local autorickshaw service created to make everyday travel easier for people in Mudipu and surrounding areas. Customers can explore destinations, check estimated fares and contact their local driver directly without complicated booking applications."}
              </p>
              <p>
                {lang === "kn"
                  ? "ಆಸ್ಪತ್ರೆ ಭೇಟಿ, ಕಾಲೇಜು ಪ್ರಯಾಣ, ಶಾಪಿಂಗ್ ಅಥವಾ ದೈನಂದಿನ ಪ್ರಯಾಣ ಯಾವುದೇ ಇರಲಿ, ನಿಮ್ಮ ಪ್ರಯಾಣವನ್ನು ಸುಲಭಗೊಳಿಸುವುದು ನಮ್ಮ ಗುರಿ."
                  : "Whether it is a hospital visit, college journey, shopping trip or an everyday local ride, Namma Auto Mudipu aims to make planning your journey simple and convenient."}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
              <img
                src={storyImageUrl}
                alt="Namma Auto Mudipu autorickshaw"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE NAMMA AUTO MUDIPU */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="inline-block h-6 w-1 rounded-full bg-[#FFC928]" />
          <h2 className="text-2xl font-bold text-[#171717]">
            {lang === "kn"
              ? "ನಮ್ಮ ಆಟೋ ಮುಡಿಪು ಏಕೆ?"
              : "Why Choose Namma Auto Mudipu?"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseList.map((item) => {
            const Icon = FEATURE_ICONS[item.icon_name] ?? MapPin;
            const title =
              lang === "kn" && item.title_kn ? item.title_kn : item.title;
            const desc =
              lang === "kn" && item.description_kn
                ? item.description_kn
                : item.description;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-2.5"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF8DF] text-[#171717] border border-[#FFC928]/40">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#171717]">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#667085]">
                  {desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. OUR AUTORICKSHAW (Only shown if additional vehicle photos or confirmed specs exist) */}
      {(vehiclePhotos.length > 0 || hasConfirmedSpecs) && (
        <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-6 w-1 rounded-full bg-[#FFC928]" />
              <h2 className="text-2xl font-bold text-[#171717]">
                Our Autorickshaw
              </h2>
            </div>

            {vehiclePhotos.length > 0 && (
              <div
                className={cn(
                  "grid gap-4",
                  vehiclePhotos.length === 1
                    ? "grid-cols-1 max-w-2xl"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                )}
              >
                {vehiclePhotos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.caption || "Namma Auto Mudipu vehicle"}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    {photo.caption && (
                      <figcaption className="px-3.5 py-2 text-xs text-[#667085]">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

            {hasConfirmedSpecs && specs && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs sm:text-sm">
                {specs.vehicle_type && (
                  <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                    <div className="text-xs text-[#667085]">Vehicle Type</div>
                    <div className="font-semibold text-[#171717]">
                      {specs.vehicle_type}
                    </div>
                  </div>
                )}
                {specs.passenger_capacity && (
                  <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                    <div className="text-xs text-[#667085]">Capacity</div>
                    <div className="font-semibold text-[#171717]">
                      {specs.passenger_capacity}
                    </div>
                  </div>
                )}
                {specs.fuel_type && (
                  <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                    <div className="text-xs text-[#667085]">Fuel Type</div>
                    <div className="font-semibold text-[#171717]">
                      {specs.fuel_type}
                    </div>
                  </div>
                )}
                {specs.facilities && (
                  <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                    <div className="text-xs text-[#667085]">Facilities</div>
                    <div className="font-semibold text-[#171717]">
                      {specs.facilities}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 10. AREAS WE SERVE & 11. GENUINE CUSTOMER REVIEWS */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div
          className={cn(
            "grid grid-cols-1 gap-8",
            reviews.length > 0 ? "lg:grid-cols-12" : ""
          )}
        >
          {/* Areas We Serve */}
          <div
            className={cn(
              "rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4",
              reviews.length > 0 ? "lg:col-span-5" : ""
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#FFC928]" />
                <h2 className="text-xl font-bold text-[#171717]">
                  {lang === "kn" ? "ನಮ್ಮ ಸೇವಾ ಪ್ರದೇಶಗಳು" : "Areas We Serve"}
                </h2>
              </div>
              <Link
                href="/destinations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
              >
                <span>View All Destinations</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {serviceAreas.map((area) => {
                const matchedDest = destinations.find(
                  (d) => d.name.toLowerCase() === area.name.toLowerCase()
                );
                const label =
                  lang === "kn" && area.name_kn ? area.name_kn : area.name;
                const href = matchedDest
                  ? `/destinations/${matchedDest.slug}`
                  : "/destinations";

                return (
                  <Link
                    key={area.id}
                    href={href}
                    className="inline-flex h-10 items-center rounded-lg bg-[#FFF8DF] border border-[#FFC928]/40 px-3.5 text-sm font-medium text-[#171717] hover:bg-[#FFC928]/30 transition-colors"
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Genuine Approved Reviews (ONLY rendered when reviews.length > 0) */}
          {reviews.length > 0 && (
            <div className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#171717]">
                {lang === "kn" ? "ಪ್ರಯಾಣಿಕರ ಅಭಿಪ್ರಾಯ" : "What Passengers Say"}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {reviews.map((review) => {
                  const text =
                    lang === "kn" && review.comment_kn
                      ? review.comment_kn
                      : review.comment;
                  return (
                    <article
                      key={review.id}
                      className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-4 space-y-2"
                    >
                      {review.rating && (
                        <div className="flex items-center gap-0.5 text-[#FFC928]">
                          {Array.from({ length: review.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                      )}
                      <p className="text-xs sm:text-sm leading-relaxed text-[#171717]">
                        &ldquo;{text}&rdquo;
                      </p>
                      <div className="text-xs font-semibold text-[#667085]">
                        — {review.customer_name}
                        {review.area ? ` (${review.area})` : ""}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 12. BOTTOM CONTACT SECTION */}
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#FFC928]/60 bg-[#FFF8DF] p-6 sm:p-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-2xl font-bold text-[#171717]">
              {lang === "kn" ? "ಆಟೋ ಬೇಕೇ?" : "Need a Ride?"}
            </h2>
            <p className="text-sm text-[#171717]/80">
              {lang === "kn"
                ? "ದರ ವಿಚಾರಣೆ, ದೈನಂದಿನ ಪ್ರಯಾಣ ಅಥವಾ ಮುಂಗಡ ಬುಕಿಂಗ್‌ಗಾಗಿ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ."
                : "Contact your local auto driver for fare enquiries, everyday rides or advance ride requests."}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a
              href={buildTelHref(business.primary_phone)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFC928] border border-[#E6B21A] px-5 text-sm font-semibold text-[#171717] hover:bg-[#F0B814] transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>Call Driver</span>
            </a>

            <a
              href={buildWhatsAppUrl({
                whatsappNumber: business.whatsapp_number,
                pickup: business.default_pickup_name,
                destination: "Autorickshaw Ride Enquiry",
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-5 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Message on WhatsApp</span>
            </a>

            <Link
              href="/fare-calculator"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#171717] hover:bg-[#F6F7F8] transition-colors"
            >
              <span>Check Fare</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Privacy Policy Anchor */}
      <section
        id="privacy"
        className="mx-auto max-w-[1440px] px-4 pt-2 pb-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-5 text-xs leading-relaxed text-[#667085]">
          <strong className="font-semibold text-[#171717]">
            Privacy Policy:{" "}
          </strong>
          {business.privacy_policy ||
            "We collect only the name, phone number, and trip details you voluntarily submit for a ride enquiry."}
        </div>
      </section>
    </div>
  );
}
