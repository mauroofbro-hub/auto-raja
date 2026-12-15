"use client";

import React from "react";
import { PhoneCall, IndianRupee, MapPinned, Smartphone } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";

export function TrustStrip() {
  const { t } = useLanguage();

  const items = [
    {
      icon: PhoneCall,
      title: t.sections.trustPoints.quickBookingTitle,
      desc: t.sections.trustPoints.quickBookingDesc,
    },
    {
      icon: IndianRupee,
      title: t.sections.trustPoints.transparentFareTitle,
      desc: t.sections.trustPoints.transparentFareDesc,
    },
    {
      icon: MapPinned,
      title: t.sections.trustPoints.localServiceTitle,
      desc: t.sections.trustPoints.localServiceDesc,
    },
    {
      icon: Smartphone,
      title: t.sections.trustPoints.directContactTitle,
      desc: t.sections.trustPoints.directContactDesc,
    },
  ];

  return (
    <section className="border-b border-[#E5E7EB] bg-[#F6F7F8]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#171717]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#171717]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#667085] mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
