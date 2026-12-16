import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { DestinationsClient } from "@/components/destinations/destinations-client";

export const metadata: Metadata = {
  title: "Destinations & Fare Calculator | Mudipu Auto Fares",
  description:
    "Check Mudipu auto fares to Deralakatte, Konaje, Mangalore University, Thokkottu, Railway Station, and nearby villages. Request one-way or round-trip rides directly.",
  alternates: {
    canonical: "/destinations",
  },
  openGraph: {
    title: "Find a Ride & Check Auto Fares | Namma Auto Mudipu",
    description:
      "Search Mudipu auto destinations, calculate one-way or round-trip fares, and contact your local driver directly on WhatsApp or Call.",
    type: "website",
  },
};

async function DestinationsContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [data, resolvedParams] = await Promise.all([
    getPublicSiteData(),
    searchParams,
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Local Autorickshaw Service",
    provider: {
      "@type": "LocalBusiness",
      name: data.business.brand_name,
      telephone: data.business.primary_phone,
    },
    areaServed: data.serviceAreas.map((a) => a.name),
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader business={data.business} />

      <main className="flex-1">
        <DestinationsClient
          business={data.business}
          driver={data.driver}
          fareSettings={data.fareSettings}
          categories={data.categories}
          destinations={data.destinations}
          initialCategorySlug={resolvedParams.category ?? ""}
        />
      </main>

      <SiteFooter
        business={data.business}
        serviceAreas={data.serviceAreas}
      />

      <MobileActionBar business={data.business} />
    </div>
  );
}

export default function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#667085]">
          Loading destinations...
        </div>
      }
    >
      <DestinationsContent searchParams={searchParams} />
    </Suspense>
  );
}
