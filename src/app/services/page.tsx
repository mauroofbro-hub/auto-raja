import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarClock,
  Car,
  GraduationCap,
  HeartPulse,
  MessageCircle,
  Phone,
  Route,
  TrainFront,
} from "lucide-react";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Auto Services in Mudipu | Namma Auto Mudipu",
  description:
    "Local autorickshaw rides, hospital visits, college trips, railway & bus station transfers, and advance ride bookings in Mudipu, Mangalore.",
  alternates: {
    canonical: "/services",
  },
};

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  car: Car,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  "calendar-clock": CalendarClock,
  "train-front": TrainFront,
  route: Route,
};

export default async function ServicesPage() {
  const data = await getPublicSiteData();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader business={data.business} />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#E5E7EB] bg-[#F6F7F8]">
          <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#667085]">
                <span className="inline-block h-3.5 w-1 rounded-full bg-[#FFC928]" />
                <span>Our Services</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
                Simple, Direct Local Auto Services
              </h1>
              <p className="text-sm sm:text-base text-[#667085]">
                Reliable point-to-point autorickshaw rides across Mudipu, Konaje, Deralakatte, and nearby areas.
              </p>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.services.map((service) => {
              const Icon = SERVICE_ICONS[service.icon_name] ?? Car;
              return (
                <div
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF8DF] text-[#171717] border border-[#FFC928]/50">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="text-xl font-bold text-[#171717]">
                      {service.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#667085]">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Link
                      href="/fare-calculator"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:underline"
                    >
                      <span>Check Fare</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-8 lg:px-12">
          <div className="rounded-2xl bg-[#1F2421] p-6 sm:p-8 text-white flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Need a Ride?</h2>
              <p className="text-sm text-[#D1D5DB] mt-1">
                Call or WhatsApp your local Mudipu auto driver directly.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={buildTelHref(data.business.primary_phone)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FFC928] px-6 text-sm font-semibold text-[#171717]"
              >
                <Phone className="h-4 w-4" />
                <span>Call Auto</span>
              </a>
              <a
                href={buildWhatsAppUrl({
                  whatsappNumber: data.business.whatsapp_number,
                  pickup: data.business.default_pickup_name,
                  destination: "Service Enquiry",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#168A43] px-6 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter business={data.business} serviceAreas={data.serviceAreas} />
      <MobileActionBar business={data.business} />
    </div>
  );
}
