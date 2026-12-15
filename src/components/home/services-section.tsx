"use client";

import React from "react";
import {
  Car,
  HeartPulse,
  GraduationCap,
  CalendarClock,
  TrainFront,
  Route,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import type { ServiceItem } from "@/types/database";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  car: Car,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  "calendar-clock": CalendarClock,
  "train-front": TrainFront,
  route: Route,
};

interface ServicesSectionProps {
  services: ServiceItem[];
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const { lang, t } = useLanguage();

  if (services.length === 0) return null;

  return (
    <section className="border-t border-[#E5E7EB] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
            {t.sections.servicesTitle}
          </h2>
          <p className="mt-1 text-sm text-[#667085]">
            {t.sections.servicesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = SERVICE_ICONS[service.icon_name] ?? Car;
            const title =
              lang === "kn" && service.title_kn
                ? service.title_kn
                : service.title;
            const desc =
              lang === "kn" && service.description_kn
                ? service.description_kn
                : service.description;

            return (
              <div
                key={service.id}
                className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-5"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFC928] text-[#171717] border border-[#E6B21A]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#171717]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">
                  {desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
