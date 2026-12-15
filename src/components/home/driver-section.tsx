"use client";

import React from "react";
import { User, Car, Languages, Phone } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildTelHref } from "@/lib/utils";
import type { BusinessSettings, DriverProfile } from "@/types/database";

interface DriverSectionProps {
  driver: DriverProfile;
  business: BusinessSettings;
}

export function DriverSection({ driver, business }: DriverSectionProps) {
  const { lang, t } = useLanguage();

  const name = lang === "kn" && driver.name_kn ? driver.name_kn : driver.name;
  const bio = lang === "kn" && driver.bio_kn ? driver.bio_kn : driver.bio;

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F6F7F8] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            {/* Driver Photo or Clean Avatar */}
            <div className="md:col-span-4 lg:col-span-3 flex justify-center md:justify-start">
              {driver.photo_url ? (
                <img
                  src={driver.photo_url}
                  alt={name}
                  className="h-44 w-44 rounded-xl border border-[#E5E7EB] object-cover"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] text-[#667085]">
                  <User className="h-16 w-16" />
                </div>
              )}
            </div>

            {/* Driver Details */}
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                  {t.sections.meetDriverTitle}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#171717]">
                  {name}
                </h2>
              </div>

              {bio && (
                <p className="max-w-2xl text-sm leading-relaxed text-[#667085] sm:text-base">
                  {bio}
                </p>
              )}

              <div className="flex flex-wrap gap-4 pt-1 text-sm text-[#171717]">
                {(driver.vehicle_model || driver.vehicle_number) && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3.5 py-2">
                    <Car className="h-4 w-4 text-[#667085]" />
                    <span>
                      <strong className="font-semibold">
                        {t.sections.vehicleLabel}:{" "}
                      </strong>
                      {[driver.vehicle_model, driver.vehicle_number]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                )}

                {driver.languages.length > 0 && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3.5 py-2">
                    <Languages className="h-4 w-4 text-[#667085]" />
                    <span>
                      <strong className="font-semibold">
                        {t.sections.languagesLabel}:{" "}
                      </strong>
                      {driver.languages.join(", ")}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <a
                  href={buildTelHref(business.primary_phone)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FFC928] px-5 text-sm font-semibold text-[#171717] border border-[#E6B21A] hover:bg-[#F0B814] transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>{t.hero.callDriver}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
