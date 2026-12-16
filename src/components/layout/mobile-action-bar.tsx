"use client";

import React from "react";
import { Phone, MessageCircle } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/utils";
import type { BusinessSettings } from "@/types/database";

interface MobileActionBarProps {
  business: BusinessSettings;
}

export function MobileActionBar({ business }: MobileActionBarProps) {
  const { t } = useLanguage();

  return (
    <>
      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E7EB] bg-white/95 p-3 backdrop-blur-sm md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <a
            href={buildTelHref(business.primary_phone)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-4 text-sm font-semibold text-[#171717] border border-[#E6B21A]"
          >
            <Phone className="h-4 w-4" />
            <span>{t.nav.callAuto}</span>
          </a>
          <a
            href={buildWhatsAppUrl({
              whatsappNumber: business.whatsapp_number,
              pickup: business.default_pickup_name,
              destination: "Local Ride",
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.nav.whatsapp}</span>
          </a>
        </div>
      </div>

      {/* Desktop Floating Sticky Call Auto Button */}
      <a
        href={buildTelHref(business.primary_phone)}
        aria-label={`${t.nav.callAuto} ${business.primary_phone}`}
        className="group hidden md:inline-flex fixed bottom-6 right-6 z-40 h-13 items-center gap-2.5 rounded-full bg-[#FFC928] px-5 text-base font-bold text-[#171717] border border-[#E6B21A] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F0B814] hover:shadow-xl"
      >
        <Phone className="h-5 w-5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
        <span>{t.nav.callAuto}</span>
      </a>
    </>
  );
}
