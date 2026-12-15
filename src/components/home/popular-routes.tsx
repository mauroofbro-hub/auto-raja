"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calculator, MessageCircle } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildWhatsAppUrl, formatINR } from "@/lib/utils";
import type { DestinationWithFare } from "@/lib/data/public-data";
import type { BusinessSettings } from "@/types/database";

interface PopularRoutesProps {
  business: BusinessSettings;
  destinations: DestinationWithFare[];
}

export function PopularRoutes({ business, destinations }: PopularRoutesProps) {
  const { lang, t } = useLanguage();

  if (destinations.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
              {t.sections.popularRoutesTitle}
            </h2>
            <p className="mt-1 text-sm text-[#667085]">
              {t.sections.popularRoutesSubtitle}
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:underline"
          >
            <span>{t.sections.viewAllDestinations}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Clean Route List */}
          <div className="lg:col-span-8 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
            {destinations.map((dest) => {
              const destName =
                lang === "kn" && dest.name_kn ? dest.name_kn : dest.name;
              const startName =
                lang === "kn" && dest.starting_location_kn
                  ? dest.starting_location_kn
                  : dest.starting_location;

              return (
                <div
                  key={dest.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/destinations/${dest.slug}`}
                      className="text-base font-semibold text-[#171717] hover:underline"
                    >
                      {startName} → {destName}
                    </Link>
                    <p className="text-xs text-[#667085] mt-0.5">
                      {dest.road_distance_km} km
                      {dest.pricing_method === "fixed"
                        ? ` · ${t.hero.fixedFareBadge}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-lg font-bold text-[#171717]">
                      {formatINR(dest.computed_fare)}
                    </div>
                    <a
                      href={buildWhatsAppUrl({
                        whatsappNumber: business.whatsapp_number,
                        pickup: dest.starting_location,
                        destination: dest.name,
                        distanceKm: dest.road_distance_km,
                        estimatedFare: dest.computed_fare,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FFC928] px-3.5 text-sm font-semibold text-[#171717] border border-[#E6B21A] hover:bg-[#F0B814] transition-colors shrink-0"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t.sections.bookNow}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fare Calculator Callout Card */}
          <div className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-xl bg-[#171717] p-6 text-white">
              <div className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFC928] text-[#171717]">
                  <Calculator className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold leading-snug">
                  {t.sections.notSureTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#D1D5DB]">
                  {t.sections.notSureBody}
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/fare-calculator"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-4 text-sm font-semibold text-[#171717] hover:bg-[#F0B814] transition-colors"
                >
                  <span>{t.sections.calculateFareBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
