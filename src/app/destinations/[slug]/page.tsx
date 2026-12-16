import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { buildTelHref, buildWhatsAppUrl, formatINR } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicSiteData();
  const dest = data.destinations.find((d) => d.slug === slug);

  if (!dest) {
    return { title: "Destination Not Found" };
  }

  return {
    title: `${dest.starting_location} to ${dest.name} Auto Fare`,
    description: `Estimated autorickshaw fare from ${dest.starting_location} to ${dest.name} (${dest.road_distance_km} km). Check fare and contact your local Mudipu auto driver directly.`,
    alternates: {
      canonical: `/destinations/${dest.slug}`,
    },
  };
}

async function DestinationDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicSiteData();
  const dest = data.destinations.find((d) => d.slug === slug);

  if (!dest) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader business={data.business} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/destinations"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#171717]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Destinations</span>
        </Link>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              {dest.category && (
                <span className="inline-block rounded-full border border-[#E5E7EB] bg-[#F6F7F8] px-3 py-1 text-xs font-medium text-[#667085] mb-2">
                  {dest.category.name}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-[#171717]">
                {dest.starting_location} → {dest.name}
              </h1>
              {dest.name_kn && (
                <p className="text-sm text-[#667085] mt-1">{dest.name_kn}</p>
              )}
            </div>

            <div className="sm:text-right">
              <div className="text-xs font-medium text-[#667085]">
                Est. One-Way Fare
              </div>
              <div className="text-3xl font-bold text-[#171717]">
                {formatINR(dest.computed_fare)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-4 text-sm">
            <div className="flex items-center gap-2.5">
              <Navigation className="h-4 w-4 text-[#667085]" />
              <span>
                <strong>Road Distance:</strong> {dest.road_distance_km} km
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#667085]" />
              <span>
                <strong>Pricing Method:</strong>{" "}
                {dest.pricing_method === "fixed" ? "Fixed Route Fare" : "Distance-Based Estimate"}
              </span>
            </div>
          </div>

          {dest.description && (
            <p className="text-sm leading-relaxed text-[#667085]">
              {dest.description}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={buildWhatsAppUrl({
                whatsappNumber: data.business.whatsapp_number,
                pickup: dest.starting_location,
                destination: dest.name,
                distanceKm: dest.road_distance_km,
                estimatedFare: dest.computed_fare,
                tripType: "one_way",
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#168A43] px-5 text-sm font-semibold text-white hover:bg-[#147438] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Request on WhatsApp</span>
            </a>

            <a
              href={buildTelHref(data.business.primary_phone)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 text-sm font-semibold text-[#171717] border border-[#E6B21A] hover:bg-[#F0B814] transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>Call Driver</span>
            </a>
          </div>

          <p className="text-xs text-[#667085] border-t border-[#E5E7EB] pt-4">
            {data.business.fare_disclaimer}
          </p>
        </div>
      </main>

      <SiteFooter
        business={data.business}
        serviceAreas={data.serviceAreas}
      />

      <MobileActionBar business={data.business} />
    </div>
  );
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#667085]">
          Loading destination details...
        </div>
      }
    >
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}
