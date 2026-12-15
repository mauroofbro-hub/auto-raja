"use client";

import React from "react";
import Link from "next/link";
import { Phone, MessageCircle, Clock, MapPin } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/utils";
import type { BusinessSettings, ServiceArea } from "@/types/database";

interface SiteFooterProps {
  business: BusinessSettings;
  serviceAreas: ServiceArea[];
}

export function SiteFooter({ business, serviceAreas }: SiteFooterProps) {
  const { lang, t } = useLanguage();

  const brandName =
    lang === "kn" && business.brand_name_kn
      ? business.brand_name_kn
      : business.brand_name;

  const hours =
    lang === "kn" && business.business_hours_kn
      ? business.business_hours_kn
      : business.business_hours;

  const disclaimer =
    lang === "kn" && business.fare_disclaimer_kn
      ? business.fare_disclaimer_kn
      : business.fare_disclaimer;

  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F6F7F8] text-[#171717] pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Disclaimer */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#171717]">{brandName}</h2>
            <p className="text-sm leading-relaxed text-[#667085]">
              {t.footer.copyright}
            </p>
            {hours && (
              <div className="flex items-start gap-2 text-sm text-[#171717]">
                <Clock className="h-4 w-4 mt-0.5 text-[#667085] shrink-0" />
                <div>
                  <span className="font-medium">{t.footer.businessHours}: </span>
                  <span className="text-[#667085]">{hours}</span>
                </div>
              </div>
            )}
          </div>

          {/* Service Areas */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#171717] mb-3">
              {t.footer.serviceAreas}
            </h3>
            <ul className="space-y-2">
              {serviceAreas.map((area) => (
                <li
                  key={area.id}
                  className="flex items-center gap-2 text-sm text-[#667085]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#667085] shrink-0" />
                  <span>
                    {lang === "kn" && area.name_kn ? area.name_kn : area.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#171717] mb-3">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/destinations" className="text-[#667085] hover:text-[#171717]">
                  {t.nav.destinations}
                </Link>
              </li>
              <li>
                <Link href="/fare-calculator" className="text-[#667085] hover:text-[#171717]">
                  {t.nav.fareCalculator}
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-[#667085] hover:text-[#171717]">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#667085] hover:text-[#171717]">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#667085] hover:text-[#171717]">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#171717]">
              {t.footer.contactInfo}
            </h3>
            <div className="flex flex-col gap-2.5">
              <a
                href={buildTelHref(business.primary_phone)}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] hover:bg-[#FFC928] transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>{business.primary_phone}</span>
              </a>
              <a
                href={buildWhatsAppUrl({
                  whatsappNumber: business.whatsapp_number,
                  pickup: business.default_pickup_name,
                  destination: "Local Ride",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#15803D] px-4 text-sm font-semibold text-white hover:bg-[#166534] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.nav.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Fare Disclaimer & Privacy */}
        <div className="mt-10 border-t border-[#E5E7EB] pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-[#667085] max-w-3xl">
            <strong className="font-semibold text-[#171717]">
              {t.footer.fareDisclaimerTitle}:{" "}
            </strong>
            {disclaimer}
          </p>
          <div className="flex items-center gap-4 text-xs text-[#667085] shrink-0">
            <Link href="/about#privacy" className="hover:text-[#171717] underline">
              {t.footer.privacyPolicy}
            </Link>
            <Link href="/admin" className="hover:text-[#171717]">
              Driver Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
